"""Main Kalvi AI orchestration service coordinating 7-intent routing, RAG, ScrapeGraphAI, and K–12 Learning Intelligence."""

from collections.abc import AsyncIterator
from dataclasses import dataclass
import uuid

from app.core.config import Settings
from app.core.instructions import build_system_instruction
from app.core.usage_monitor import usage_monitor
from app.learning.pedagogy import is_time_sensitive_query
from app.learning.service import EducationalIntelligenceService, LIVE_INFO_UNAVAILABLE_PREFIX
from app.memory.service import ConversationMemoryService
from app.memory.summarizer import build_short_term_window_and_summary
from app.providers.base import BaseAIProvider, ProviderMessage
from app.rag.retriever import RAGRetriever
from app.schemas.ai import (
    ChatRequest,
    ChatResponse,
    CitationItem,
    IntentCategory,
    LanguageTone,
    ResolvedMode,
    SourceReference,
)
from app.services.classifier import should_use_scrapegraph
from app.services.conversation_store import ConversationStore
from app.services.intent_router import IntentDecision, IntentRouter
from app.services.knowledge_base import SchoolKnowledgeBase
from app.services.scrapegraph_service import ScrapeGraphService

INSUFFICIENT_SCHOOL_CONTEXT_FALLBACK = (
    "I could not find enough verified information in the KalviNet Academy knowledge base to answer that school-specific "
    "question accurately. I do not invent school fees, schedules, teacher qualifications, or affiliations.\n\n"
    "Please check our official pages:\n"
    "- [Admissions Checklist & Fees](/admissions)\n"
    "- [Find a Partner School](/find-school)\n"
    "- [Contact & Support](/contact)"
)

MISSING_TEXTBOOK_CHAPTER_NOTE = (
    "Note: That specific textbook chapter/exercise is not indexed in the approved KalviNet Academy knowledge base yet. "
    "I will not pretend to quote an unindexed chapter—below is a general curriculum-aligned concept explanation. "
    "Visit [Curriculum Framework](/academics/curriculum) for indexed syllabus details."
)


@dataclass
class PreparedChatContext:
    conversation_id: str
    decision: IntentDecision
    detected_mode: ResolvedMode
    intent: IntentCategory
    language: LanguageTone
    system_instruction: str
    messages: list[ProviderMessage]
    citations: list[CitationItem]
    used_scrapegraph: bool
    scrapegraph_sources: list[SourceReference]
    direct_reply: str | None = None
    direct_provider: str = ""
    direct_model: str = ""
    school_part_text: str | None = None
    learning_subquery: str | None = None
    subject_area: str | None = None
    grade_band: str | None = None
    teaching_mode: str | None = None
    verified_calculation: str | None = None
    time_sensitive_fallback: bool = False


class KalviChatService:
    """High-level chat orchestrator independent of concrete AI vendor SDKs."""

    def __init__(
        self,
        *,
        settings: Settings,
        provider: BaseAIProvider,
        knowledge_base: SchoolKnowledgeBase,
        conversation_store: ConversationStore,
        scrapegraph_service: ScrapeGraphService,
        rag_retriever: RAGRetriever | None = None,
        intent_router: IntentRouter | None = None,
        learning_service: EducationalIntelligenceService | None = None,
        memory_service: ConversationMemoryService | None = None,
    ) -> None:
        self._settings = settings
        self._provider = provider
        self._kb = knowledge_base
        self._store = conversation_store
        self._scrapegraph = scrapegraph_service
        self._rag_retriever = rag_retriever
        self._router = intent_router or IntentRouter(
            provider=provider,
            use_llm_classifier=settings.is_provider_configured,
        )
        self._learning = learning_service or EducationalIntelligenceService()
        self._memory = memory_service

    def _get_or_create_conv(self, request: ChatRequest, owner_user_id: str | None) -> dict:
        if self._memory is not None:
            return self._memory.get_or_create(
                request.conversation_id,
                title_hint=request.message,
                mode=request.mode,
                owner_user_id=owner_user_id,
            )
        return self._store.get_or_create(
            request.conversation_id,
            title_hint=request.message,
            mode=request.mode,
        )

    def _save_turn(
        self,
        conversation_id: str,
        *,
        user_content: str,
        assistant_content: str,
        detected_mode: ResolvedMode,
        citations: list[CitationItem],
        scrapegraph_sources: list[SourceReference],
        intent: IntentCategory,
        owner_user_id: str | None,
    ) -> str:
        if self._memory is not None:
            return self._memory.append_turn(
                conversation_id,
                user_content=user_content,
                assistant_content=assistant_content,
                detected_mode=detected_mode,
                citations=citations,
                scrapegraph_sources=scrapegraph_sources,
                intent=intent,
                owner_user_id=owner_user_id,
            )
        return self._store.append_turn(
            conversation_id,
            user_content=user_content,
            assistant_content=assistant_content,
            detected_mode=detected_mode,
            citations=citations,
            scrapegraph_sources=scrapegraph_sources,
        )

    def _load_preferences(self, owner_user_id: str | None) -> dict:
        if self._memory is not None and owner_user_id:
            return self._memory.get_preferences(owner_user_id)
        return {
            "preferred_language": "auto",
            "grade_level": None,
            "preferred_subjects": [],
            "default_learning_mode": "auto",
        }

    def _bounded_context_and_summary(
        self,
        request: ChatRequest,
        stored_messages: list,
        existing_summary: str,
    ) -> tuple[str, list[ProviderMessage]]:
        if stored_messages:
            source = [ProviderMessage(role=m.role, content=m.content) for m in stored_messages]
        else:
            source = [
                ProviderMessage(role="assistant" if m.role == "assistant" else "user", content=m.content)
                for m in request.history
                if m.role in ("user", "assistant")
            ]
        summary, short_window = build_short_term_window_and_summary(
            source,
            existing_summary=existing_summary,
            short_term_limit=self._settings.short_term_history_messages,
            max_summary_chars=self._settings.context_summary_max_chars,
        )
        short_window.append(ProviderMessage(role="user", content=request.message))
        return summary, short_window

    @staticmethod
    def _attach_summary_and_prefs(system_instruction: str, summary: str, prefs: dict) -> str:
        extras: list[str] = []
        if summary.strip():
            extras.append(f"\nEarlier Conversation Summary (bounded context):\n{summary.strip()}")
        subjects = prefs.get("preferred_subjects") or []
        if subjects:
            extras.append(f"\nOptional Student Subject Preferences: {', '.join(subjects)}")
        return system_instruction + "".join(extras)

    def _merge_history(
        self,
        request: ChatRequest,
        stored_messages: list,
    ) -> list[ProviderMessage]:
        limit = self._settings.ai_max_history_messages
        if stored_messages:
            source = [ProviderMessage(role=m.role, content=m.content) for m in stored_messages[-limit:]]
        else:
            source = [
                ProviderMessage(role="assistant" if m.role == "assistant" else "user", content=m.content)
                for m in request.history[-limit:]
                if m.role in ("user", "assistant")
            ]
        source.append(ProviderMessage(role="user", content=request.message))
        return source[-(limit + 1) :]

    def _prior_history(self, request: ChatRequest, stored_messages: list) -> list[ProviderMessage]:
        limit = self._settings.ai_max_history_messages
        if stored_messages:
            return [ProviderMessage(role=m.role, content=m.content) for m in stored_messages[-limit:]]
        return [
            ProviderMessage(role="assistant" if m.role == "assistant" else "user", content=m.content)
            for m in request.history[-limit:]
            if m.role in ("user", "assistant")
        ]

    async def _run_school_rag(self, query: str) -> tuple[bool, list[CitationItem], str]:
        """Return (has_context, citations, formatted_context). Never invents school facts."""
        if self._rag_retriever is not None:
            retrieval = self._rag_retriever.retrieve(query, top_k=self._settings.rag_top_k)
            if retrieval.insufficient_context:
                return False, [], ""
            return True, retrieval.citations, retrieval.formatted_context

        chunks = await self._kb.retrieve(
            query,
            top_k=2,
            provider=self._provider,
            use_embeddings=self._settings.is_provider_configured,
            timeout=min(self._settings.ai_request_timeout_seconds, 10.0),
        )
        if not chunks:
            return False, [], ""
        return True, self._kb.to_citations(chunks), self._kb.format_context(chunks)

    async def _build_school_subresponse(self, school_query: str, language: LanguageTone) -> tuple[str, list[CitationItem]]:
        has_ctx, citations, rag_context = await self._run_school_rag(school_query)
        if not has_ctx:
            return INSUFFICIENT_SCHOOL_CONTEXT_FALLBACK, []
        system_instruction = build_system_instruction(
            mode="school",
            language=language,
            rag_context=rag_context,
            intent="SCHOOL_INFORMATION",
        )
        completion = await self._provider.generate(
            [ProviderMessage(role="user", content=school_query)],
            system_instruction=system_instruction,
            timeout=self._settings.ai_request_timeout_seconds,
            temperature=self._settings.ai_temperature,
            max_tokens=self._settings.ai_max_tokens,
        )
        return completion.content, citations

    async def prepare_context(self, request: ChatRequest, *, owner_user_id: str | None = None) -> PreparedChatContext:
        conv = self._get_or_create_conv(request, owner_user_id)
        conversation_id = conv["conversation_id"]
        prefs = self._load_preferences(owner_user_id)
        effective_mode = request.mode if request.mode != "auto" else prefs.get("default_learning_mode", "auto")
        effective_grade = request.grade_level or prefs.get("grade_level")
        prior = self._prior_history(request, conv["messages"])
        context_summary, bounded_messages = self._bounded_context_and_summary(
            request,
            conv["messages"],
            str(conv.get("context_summary", "")),
        )

        decision = await self._router.route(
            request.message,
            requested_mode=effective_mode,
            history=prior,
            timeout=min(self._settings.ai_request_timeout_seconds, 8.0),
        )
        preferred_lang = prefs.get("preferred_language", "auto")
        effective_language: LanguageTone = (
            preferred_lang if preferred_lang in ("english", "tamil", "tanglish") else decision.language
        )

        # 1. SAFETY_SENSITIVE — immediate safeguarding & human escalation response (no RAG/LLM)
        if decision.intent == "SAFETY_SENSITIVE" and decision.safety_response:
            return PreparedChatContext(
                conversation_id=conversation_id,
                decision=decision,
                detected_mode="school",
                intent="SAFETY_SENSITIVE",
                language=decision.language,
                system_instruction="",
                messages=[],
                citations=[],
                used_scrapegraph=False,
                scrapegraph_sources=[],
                direct_reply=decision.safety_response,
                direct_provider="safety-guardrail",
                direct_model="policy-v1",
            )

        # 2. CLARIFICATION_REQUIRED — immediate concise clarifying question
        if decision.intent == "CLARIFICATION_REQUIRED" and decision.clarification_question:
            return PreparedChatContext(
                conversation_id=conversation_id,
                decision=decision,
                detected_mode="learning",
                intent="CLARIFICATION_REQUIRED",
                language=decision.language,
                system_instruction="",
                messages=[],
                citations=[],
                used_scrapegraph=False,
                scrapegraph_sources=[],
                direct_reply=decision.clarification_question,
                direct_provider="intent-router",
                direct_model="clarify-v1",
            )

        citations: list[CitationItem] = []
        rag_context = ""
        web_context = ""
        used_scrapegraph = False
        scrapegraph_sources: list[SourceReference] = []

        # 3. SCHOOL_INFORMATION — strict RAG only (NEVER fall back to general LLM invention)
        if decision.intent == "SCHOOL_INFORMATION":
            has_ctx, citations, rag_context = await self._run_school_rag(request.message)
            if not has_ctx:
                if self._memory is not None and hasattr(self._memory, "record_unanswered"):
                    try:
                        self._memory.record_unanswered(
                            question=request.message,
                            intent=decision.intent,
                            language=effective_language,
                        )
                    except Exception:
                        pass
                return PreparedChatContext(
                    conversation_id=conversation_id,
                    decision=decision,
                    detected_mode="school",
                    intent="SCHOOL_INFORMATION",
                    language=decision.language,
                    system_instruction="",
                    messages=[],
                    citations=[],
                    used_scrapegraph=False,
                    scrapegraph_sources=[],
                    direct_reply=INSUFFICIENT_SCHOOL_CONTEXT_FALLBACK,
                    direct_provider="rag-fallback",
                    direct_model="knowledge-gate-v1",
                )
            system_instruction = self._attach_summary_and_prefs(
                build_system_instruction(
                    mode="school",
                    language=effective_language,
                    rag_context=rag_context,
                    intent="SCHOOL_INFORMATION",
                ),
                context_summary,
                prefs,
            )
            return PreparedChatContext(
                conversation_id=conversation_id,
                decision=decision,
                detected_mode="school",
                intent="SCHOOL_INFORMATION",
                language=effective_language,
                system_instruction=system_instruction,
                messages=bounded_messages,
                citations=citations,
                used_scrapegraph=False,
                scrapegraph_sources=[],
            )

        # 4. MIXED_QUERY — split school RAG part + K–12 educational intelligence part
        if decision.intent == "MIXED_QUERY" and decision.school_subquery and decision.learning_subquery:
            school_part, citations = await self._build_school_subresponse(
                decision.school_subquery,
                effective_language,
            )
            plan = self._learning.build_plan(
                decision.learning_subquery,
                language=effective_language,
                history=prior,
                explicit_grade=effective_grade or decision.grade_level,
                explicit_teaching_mode=request.teaching_mode,
            )
            if plan.safety_refusal:
                return PreparedChatContext(
                    conversation_id=conversation_id,
                    decision=decision,
                    detected_mode="school",
                    intent="SAFETY_SENSITIVE",
                    language=decision.language,
                    system_instruction="",
                    messages=[],
                    citations=citations,
                    used_scrapegraph=False,
                    scrapegraph_sources=[],
                    direct_reply=f"### School Information\n{school_part}\n\n{plan.safety_refusal}",
                    direct_provider="safety-guardrail",
                    direct_model="policy-v1",
                )
            return PreparedChatContext(
                conversation_id=conversation_id,
                decision=decision,
                detected_mode="school",
                intent="MIXED_QUERY",
                language=decision.language,
                system_instruction=plan.system_instruction,
                messages=[ProviderMessage(role="user", content=decision.learning_subquery)],
                citations=citations,
                used_scrapegraph=False,
                scrapegraph_sources=[],
                school_part_text=school_part,
                learning_subquery=decision.learning_subquery,
                subject_area=plan.subject.id,
                grade_band=plan.grade_band,
                teaching_mode=plan.teaching_mode,
                verified_calculation=plan.calculation.formatted if plan.calculation else None,
                time_sensitive_fallback=plan.time_sensitive_unavailable,
            )

        # 5. CURRICULUM_SPECIFIC — combine indexed RAG curriculum context + K–12 educational plan
        if decision.intent == "CURRICULUM_SPECIFIC":
            has_ctx, citations, rag_context = await self._run_school_rag(request.message)
            if not has_ctx:
                rag_context = MISSING_TEXTBOOK_CHAPTER_NOTE
            plan = self._learning.build_plan(
                request.message,
                language=effective_language,
                history=prior,
                explicit_grade=effective_grade or decision.grade_level,
                explicit_teaching_mode=request.teaching_mode,
                rag_context=rag_context,
                curriculum_specific=True,
            )
            if plan.safety_refusal:
                return PreparedChatContext(
                    conversation_id=conversation_id,
                    decision=decision,
                    detected_mode="learning",
                    intent="SAFETY_SENSITIVE",
                    language=decision.language,
                    system_instruction="",
                    messages=[],
                    citations=[],
                    used_scrapegraph=False,
                    scrapegraph_sources=[],
                    direct_reply=plan.safety_refusal,
                    direct_provider="safety-guardrail",
                    direct_model="policy-v1",
                )
            return PreparedChatContext(
                conversation_id=conversation_id,
                decision=decision,
                detected_mode="learning",
                intent="CURRICULUM_SPECIFIC",
                language=effective_language,
                system_instruction=self._attach_summary_and_prefs(plan.system_instruction, context_summary, prefs),
                messages=bounded_messages,
                citations=citations,
                used_scrapegraph=False,
                scrapegraph_sources=[],
                subject_area=plan.subject.id,
                grade_band=plan.grade_band,
                teaching_mode=plan.teaching_mode,
                verified_calculation=plan.calculation.formatted if plan.calculation else None,
                time_sensitive_fallback=plan.time_sensitive_unavailable,
            )

        # 6. GENERAL_KNOWLEDGE or 7. ACADEMIC_LEARNING — Educational Intelligence + optional ScrapeGraphAI
        wants_web = should_use_scrapegraph(
            request.message,
            resolved_mode="learning",
            use_web_research=request.use_web_research,
            source_url=request.source_url,
        ) or (is_time_sensitive_query(request.message) and request.use_web_research is not False)

        web_search_configured = self._settings.scrapegraph_enabled and self._settings.is_provider_configured
        if wants_web and self._settings.scrapegraph_enabled:
            sg_result = await self._scrapegraph.research(
                request.message,
                source_url=request.source_url,
            )
            if sg_result.used:
                used_scrapegraph = True
                web_context = sg_result.summary
                scrapegraph_sources = sg_result.sources

        plan = self._learning.build_plan(
            request.message,
            language=effective_language,
            history=prior,
            explicit_grade=effective_grade or decision.grade_level,
            explicit_teaching_mode=request.teaching_mode,
            web_context=web_context,
            web_search_configured=web_search_configured and used_scrapegraph,
        )
        if plan.safety_refusal:
            return PreparedChatContext(
                conversation_id=conversation_id,
                decision=decision,
                detected_mode="learning",
                intent="SAFETY_SENSITIVE",
                language=effective_language,
                system_instruction="",
                messages=[],
                citations=[],
                used_scrapegraph=False,
                scrapegraph_sources=[],
                direct_reply=plan.safety_refusal,
                direct_provider="safety-guardrail",
                direct_model="policy-v1",
            )

        return PreparedChatContext(
            conversation_id=conversation_id,
            decision=decision,
            detected_mode="learning",
            intent=decision.intent,
            language=effective_language,
            system_instruction=self._attach_summary_and_prefs(plan.system_instruction, context_summary, prefs),
            messages=bounded_messages,
            citations=[],
            used_scrapegraph=used_scrapegraph,
            scrapegraph_sources=scrapegraph_sources,
            subject_area=plan.subject.id,
            grade_band=plan.grade_band,
            teaching_mode=plan.teaching_mode,
            verified_calculation=plan.calculation.formatted if plan.calculation else None,
            time_sensitive_fallback=plan.time_sensitive_unavailable,
        )

    async def chat(self, request: ChatRequest, *, owner_user_id: str | None = None) -> ChatResponse:
        ctx = await self.prepare_context(request, owner_user_id=owner_user_id)

        if ctx.direct_reply:
            msg_id = self._save_turn(
                ctx.conversation_id,
                user_content=request.message,
                assistant_content=ctx.direct_reply,
                detected_mode=ctx.detected_mode,
                citations=ctx.citations,
                scrapegraph_sources=[],
                intent=ctx.intent,
                owner_user_id=owner_user_id,
            )
            return ChatResponse(
                conversation_id=ctx.conversation_id,
                message_id=msg_id,
                reply=ctx.direct_reply,
                mode=request.mode,
                detected_mode=ctx.detected_mode,
                intent=ctx.intent,
                intent_confidence=ctx.decision.confidence,
                routing_reasoning=ctx.decision.reasoning,
                subqueries=ctx.decision.subqueries_dict(),
                subject_area=ctx.subject_area,
                grade_band=ctx.grade_band,
                teaching_mode=ctx.teaching_mode,
                verified_calculation=ctx.verified_calculation,
                time_sensitive_fallback=ctx.time_sensitive_fallback,
                language_detected=ctx.language,
                provider=ctx.direct_provider,
                model=ctx.direct_model,
                citations=ctx.citations,
                used_scrapegraph=False,
                scrapegraph_sources=[],
            )

        usage_monitor.check_limits(
            max_daily_requests=self._settings.ai_max_daily_requests,
            daily_budget_usd=self._settings.ai_daily_budget_usd,
        )
        completion = await self._provider.generate(
            ctx.messages,
            system_instruction=ctx.system_instruction,
            timeout=self._settings.ai_request_timeout_seconds,
            temperature=self._settings.ai_temperature,
            max_tokens=self._settings.ai_max_tokens,
        )
        usage_monitor.record(
            input_text=ctx.system_instruction + "\n" + request.message,
            output_text=completion.content,
        )

        prefix = LIVE_INFO_UNAVAILABLE_PREFIX if ctx.time_sensitive_fallback else ""
        if ctx.intent == "MIXED_QUERY" and ctx.school_part_text is not None:
            final_reply = (
                f"### School Information\n{ctx.school_part_text}\n\n"
                f"### Learning Explanation\n{prefix}{completion.content}"
            )
        else:
            final_reply = f"{prefix}{completion.content}"

        msg_id = self._save_turn(
            ctx.conversation_id,
            user_content=request.message,
            assistant_content=final_reply,
            detected_mode=ctx.detected_mode,
            citations=ctx.citations,
            scrapegraph_sources=ctx.scrapegraph_sources,
            intent=ctx.intent,
            owner_user_id=owner_user_id,
        )

        return ChatResponse(
            conversation_id=ctx.conversation_id,
            message_id=msg_id,
            reply=final_reply,
            mode=request.mode,
            detected_mode=ctx.detected_mode,
            intent=ctx.intent,
            intent_confidence=ctx.decision.confidence,
            routing_reasoning=ctx.decision.reasoning,
            subqueries=ctx.decision.subqueries_dict(),
            subject_area=ctx.subject_area,
            grade_band=ctx.grade_band,
            teaching_mode=ctx.teaching_mode,
            verified_calculation=ctx.verified_calculation,
            time_sensitive_fallback=ctx.time_sensitive_fallback,
            language_detected=ctx.language,
            provider=completion.provider,
            model=completion.model,
            citations=ctx.citations,
            used_scrapegraph=ctx.used_scrapegraph,
            scrapegraph_sources=ctx.scrapegraph_sources,
        )

    async def stream_chat(self, request: ChatRequest, *, owner_user_id: str | None = None) -> AsyncIterator[dict]:
        """Yield structured events (`meta`, `delta`, `done`) for SSE streaming."""
        ctx = await self.prepare_context(request, owner_user_id=owner_user_id)

        meta_payload = {
            "conversation_id": ctx.conversation_id,
            "mode": request.mode,
            "detected_mode": ctx.detected_mode,
            "intent": ctx.intent,
            "intent_confidence": ctx.decision.confidence,
            "routing_reasoning": ctx.decision.reasoning,
            "subqueries": ctx.decision.subqueries_dict(),
            "subject_area": ctx.subject_area,
            "grade_band": ctx.grade_band,
            "teaching_mode": ctx.teaching_mode,
            "verified_calculation": ctx.verified_calculation,
            "time_sensitive_fallback": ctx.time_sensitive_fallback,
            "language_detected": ctx.language,
            "provider": ctx.direct_provider or self._provider.provider_name,
            "model": ctx.direct_model or self._provider.model_name,
            "citations": [c.model_dump() for c in ctx.citations],
            "used_scrapegraph": ctx.used_scrapegraph,
            "scrapegraph_sources": [s.model_dump() for s in ctx.scrapegraph_sources],
        }
        yield {"event": "meta", "data": meta_payload}

        if ctx.direct_reply:
            msg_id = self._save_turn(
                ctx.conversation_id,
                user_content=request.message,
                assistant_content=ctx.direct_reply,
                detected_mode=ctx.detected_mode,
                citations=ctx.citations,
                scrapegraph_sources=[],
                intent=ctx.intent,
                owner_user_id=owner_user_id,
            )
            yield {"event": "delta", "data": {"token": ctx.direct_reply}}
            yield {"event": "done", "data": {"message_id": msg_id, "conversation_id": ctx.conversation_id}}
            return

        collected_chunks: list[str] = []
        if ctx.intent == "MIXED_QUERY" and ctx.school_part_text is not None:
            school_prefix = f"### School Information\n{ctx.school_part_text}\n\n### Learning Explanation\n"
            collected_chunks.append(school_prefix)
            yield {"event": "delta", "data": {"token": school_prefix}}

        if ctx.time_sensitive_fallback:
            collected_chunks.append(LIVE_INFO_UNAVAILABLE_PREFIX)
            yield {"event": "delta", "data": {"token": LIVE_INFO_UNAVAILABLE_PREFIX}}

        usage_monitor.check_limits(
            max_daily_requests=self._settings.ai_max_daily_requests,
            daily_budget_usd=self._settings.ai_daily_budget_usd,
        )
        async for token in self._provider.stream(
            ctx.messages,
            system_instruction=ctx.system_instruction,
            timeout=self._settings.ai_request_timeout_seconds,
            temperature=self._settings.ai_temperature,
            max_tokens=self._settings.ai_max_tokens,
        ):
            collected_chunks.append(token)
            yield {"event": "delta", "data": {"token": token}}

        full_text = "".join(collected_chunks).strip()
        usage_monitor.record(
            input_text=ctx.system_instruction + "\n" + request.message,
            output_text=full_text,
        )
        msg_id = self._save_turn(
            ctx.conversation_id,
            user_content=request.message,
            assistant_content=full_text,
            detected_mode=ctx.detected_mode,
            citations=ctx.citations,
            scrapegraph_sources=ctx.scrapegraph_sources,
            intent=ctx.intent,
            owner_user_id=owner_user_id,
        )
        yield {
            "event": "done",
            "data": {
                "message_id": msg_id or f"msg-{uuid.uuid4().hex[:10]}",
                "conversation_id": ctx.conversation_id,
            },
        }

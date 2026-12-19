"""Structured 7-intent routing system for Kalvi AI with conversation context & multilingual support."""

from dataclasses import dataclass
import json
import re
from typing import Any

from app.core.instructions import INTENT_CLASSIFIER_SYSTEM_PROMPT
from app.providers.base import BaseAIProvider, ProviderMessage
from app.schemas.ai import ChatMode, IntentCategory, LanguageTone, ResolvedMode
from app.services.classifier import detect_language_tone
from app.services.safety import evaluate_safety

VALID_INTENTS: set[str] = {
    "SCHOOL_INFORMATION",
    "GENERAL_KNOWLEDGE",
    "ACADEMIC_LEARNING",
    "CURRICULUM_SPECIFIC",
    "MIXED_QUERY",
    "CLARIFICATION_REQUIRED",
    "SAFETY_SENSITIVE",
}

SCHOOL_TERMS = (
    "kalvinet",
    "kalvi net",
    "fee",
    "fees",
    "tuition",
    "cost",
    "admission",
    "admissions",
    "enroll",
    "apply",
    "checklist",
    "eligibility",
    "age criteria",
    "transfer certificate",
    "tc",
    "emis",
    "teacher",
    "educator",
    "faculty",
    "timing",
    "timings",
    "schedule",
    "school hours",
    "policy",
    "policies",
    "contact",
    "helpline",
    "scholarship",
    "parent login",
    "school login",
    "find school",
    "partner school",
    "campus",
    "district",
    "coimbatore",
    "madurai",
    "chennai",
    "கட்டணம்",
    "சேர்க்கை",
    "ஆசிரியர்",
    "பள்ளி நேரம்",
    "பள்ளிகள்",
    "fees evlo",
    "admission epdi",
    "school timing",
)

CURRICULUM_TERMS = (
    "samacheer",
    "scert",
    "syllabus",
    "textbook",
    "chapter",
    "unit ",
    "lesson ",
    "exercise ",
    "blueprint",
    "sslc",
    "hsc",
    "cbse",
    "icse",
    "curriculum",
    "பாடத்திட்டம்",
    "அலகு",
    "பாடம்",
    "புத்தகம்",
    "சமச்சீர்",
)

ACADEMIC_TERMS = (
    "solve",
    "explain",
    "derive",
    "formula",
    "equation",
    "quadratic",
    "pythagoras",
    "theorem",
    "proof",
    "calculate",
    "numerical",
    "example",
    "doubt",
    "homework",
    "python",
    "code",
    "loop",
    "algorithm",
    "grammar",
    "photosynthesis",
    "newton",
    "force",
    "velocity",
    "atom",
    "algebra",
    "geometry",
    "trigonometry",
    "calculus",
    "fractions",
    "கணக்கு",
    "விளக்கு",
    "சூத்திரம்",
    "உதாரணம்",
    "இலக்கணம்",
    "புரியவில்லை",
    "epdi work",
    "eppadi solve",
    "example sollu",
)

FOLLOW_UP_PREFIXES = (
    "what about",
    "how about",
    "and for",
    "and what",
    "also for",
    "give another",
    "another example",
    "more details",
    "tell me more",
    "explain more",
    "why?",
    "athoda",
    "adhu",
    "அதற்கு",
    "அதற்கான",
    "மேலும்",
    "இன்னொரு",
)

GRADE_RE = re.compile(
    r"\b(?:lkg|ukg|pre-?primary|foundation|primary|middle|high school|sslc|hsc|class\s*(?:1[0-2]|[1-9])|grade\s*(?:1[0-2]|[1-9])|(?:1[0-2]|[1-9])th)\b",
    re.IGNORECASE,
)
MIXED_SPLIT_RE = re.compile(
    r"\s+(?:and\s+also|and\s+explain|and\s+solve|and\s+teach|and\s+help\s+me|also\s+explain|also\s+tell\s+me|also\s+solve|matrum|மேலும்)\s+|;\s*",
    re.IGNORECASE,
)

AMBIGUOUS_SINGLE_PHRASES = {
    "fees",
    "fee",
    "syllabus",
    "curriculum",
    "exam",
    "exams",
    "help",
    "help me",
    "tell me",
    "info",
    "details",
    "admission",
    "program",
    "programs",
    "how much",
    "which one",
    "கட்டணம்",
    "பாடத்திட்டம்",
    "உதவி",
    "help venum",
    "fees sollu",
}


@dataclass(frozen=True)
class IntentDecision:
    intent: IntentCategory
    confidence: float
    language: LanguageTone
    resolved_mode: ResolvedMode
    grade_level: str | None = None
    curriculum_scope: str | None = None
    school_subquery: str | None = None
    learning_subquery: str | None = None
    clarification_question: str | None = None
    safety_response: str | None = None
    reasoning: str = ""
    used_llm_classifier: bool = False

    def subqueries_dict(self) -> dict[str, str] | None:
        if self.intent != "MIXED_QUERY":
            return None
        payload: dict[str, str] = {}
        if self.school_subquery:
            payload["school"] = self.school_subquery
        if self.learning_subquery:
            payload["learning"] = self.learning_subquery
        return payload or None


def _extract_grade(text: str) -> str | None:
    match = GRADE_RE.search(text)
    return match.group(0).strip() if match else None


def _extract_curriculum(text: str) -> str | None:
    lower = text.lower()
    if "samacheer" in lower or "scert" in lower or "சமச்சீர்" in lower:
        return "TN Samacheer Kalvi"
    if "cbse" in lower:
        return "CBSE"
    if "icse" in lower:
        return "ICSE"
    if "sslc" in lower:
        return "TN SSLC (Class 10)"
    if "hsc" in lower:
        return "TN HSC (Classes 11–12)"
    return None


def _build_clarification(topic: str, language: LanguageTone) -> str:
    if language == "tamil":
        return (
            f"உங்களுக்கு துல்லியமாக உதவ **{topic}** குறித்த **வகுப்பு (LKG–Class 12)** "
            "மற்றும் **பாடத்திட்டம் (எ.கா. TN Samacheer Kalvi)** அல்லது நீங்கள் அறிய விரும்பும் கேள்வியை சற்று தெளிவாக கூற முடியுமா?"
        )
    if language == "tanglish":
        return (
            f"Ungalukku correct-ah help panna **{topic}** pathi endha **class (LKG–Class 12)**, "
            "**curriculum (e.g., TN Samacheer Kalvi)**, alladhu exact doubt nu konjam clear-ah sollunga?"
        )
    return (
        f"To give you the most accurate answer about **{topic}**, could you clarify the "
        "**grade/class (LKG–Class 12)** and **curriculum** (e.g., TN Samacheer Kalvi), or what specific detail you need?"
    )


def _split_mixed_query(query: str) -> tuple[str | None, str | None]:
    parts = [p.strip(" ,.?!") for p in MIXED_SPLIT_RE.split(query) if p.strip(" ,.?!")]
    if len(parts) < 2:
        # Also attempt splitting on " and " when clauses carry distinct signals
        and_parts = [p.strip(" ,.?!") for p in re.split(r"\s+and\s+", query, maxsplit=1, flags=re.IGNORECASE) if p.strip()]
        if len(and_parts) == 2:
            parts = and_parts
        else:
            return None, None

    school_parts: list[str] = []
    learning_parts: list[str] = []
    for part in parts:
        pl = part.lower()
        has_s = any(term in pl for term in SCHOOL_TERMS)
        has_l = any(term in pl for term in ACADEMIC_TERMS)
        if has_s and not has_l:
            school_parts.append(part)
        elif has_l and not has_s:
            learning_parts.append(part)
        elif has_s and has_l:
            if len(school_parts) <= len(learning_parts):
                school_parts.append(part)
            else:
                learning_parts.append(part)
        else:
            # Attach trailing generic fragments to learning if learning already present
            if learning_parts:
                learning_parts.append(part)
            else:
                school_parts.append(part)

    if school_parts and learning_parts:
        return ". ".join(school_parts), ". ".join(learning_parts)
    return None, None


def _last_user_context(history: list[ProviderMessage]) -> str:
    user_msgs = [m.content for m in history if m.role == "user"]
    return " | ".join(user_msgs[-3:])


def _infer_prior_intent_hint(history: list[ProviderMessage]) -> IntentCategory | None:
    if not history:
        return None
    recent_user = " ".join(m.content.lower() for m in history[-4:] if m.role == "user")
    if any(t in recent_user for t in SCHOOL_TERMS):
        return "SCHOOL_INFORMATION"
    if any(t in recent_user for t in CURRICULUM_TERMS):
        return "CURRICULUM_SPECIFIC"
    if any(t in recent_user for t in ACADEMIC_TERMS):
        return "ACADEMIC_LEARNING"
    return None


def _parse_json_object(raw: str) -> dict[str, Any] | None:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", cleaned, flags=re.IGNORECASE | re.DOTALL).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end <= start:
        return None
    try:
        parsed = json.loads(cleaned[start : end + 1])
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


def _intent_to_mode(intent: IntentCategory) -> ResolvedMode:
    if intent in ("SCHOOL_INFORMATION", "SAFETY_SENSITIVE"):
        return "school"
    return "learning"


class IntentRouter:
    """Routes Kalvi AI queries into 7 structured intents using safety checks, context, and optional LLM classification."""

    def __init__(self, provider: BaseAIProvider | None = None, *, use_llm_classifier: bool = False) -> None:
        self._provider = provider
        self._use_llm_classifier = use_llm_classifier

    def _heuristic_classify(
        self,
        query: str,
        *,
        language: LanguageTone,
        requested_mode: ChatMode,
        history: list[ProviderMessage],
    ) -> IntentDecision:
        lower = query.lower().strip()
        stripped_punct = re.sub(r"[?!.,;:]+", "", lower).strip()
        grade = _extract_grade(query)
        curriculum = _extract_curriculum(query)
        prior_intent = _infer_prior_intent_hint(history)

        has_school = any(term in lower for term in SCHOOL_TERMS)
        has_curriculum = any(term in lower for term in CURRICULUM_TERMS)
        has_academic = any(term in lower for term in ACADEMIC_TERMS)
        is_follow_up = bool(history) and (
            any(lower.startswith(prefix) for prefix in FOLLOW_UP_PREFIXES)
            or (len(query.split()) <= 5 and prior_intent is not None)
        )

        # Ambiguity detection for standalone vague queries with no conversation context
        if requested_mode == "auto" and not history:
            if stripped_punct in AMBIGUOUS_SINGLE_PHRASES:
                return IntentDecision(
                    intent="CLARIFICATION_REQUIRED",
                    confidence=0.9,
                    language=language,
                    resolved_mode="learning",
                    grade_level=grade,
                    curriculum_scope=curriculum,
                    clarification_question=_build_clarification(stripped_punct or "your request", language),
                    reasoning="Standalone query is ambiguous without grade, curriculum, or context.",
                )
            if (
                re.search(r"\b(?:chapter|unit|lesson|exercise)\s*\d+\b", lower)
                and not grade
                and not curriculum
            ):
                return IntentDecision(
                    intent="CLARIFICATION_REQUIRED",
                    confidence=0.88,
                    language=language,
                    resolved_mode="learning",
                    clarification_question=_build_clarification("that chapter/lesson", language),
                    reasoning="Chapter reference is missing grade level and curriculum.",
                )

        # Explicit mode overrides (still preserve clarification only in auto)
        if requested_mode == "school":
            return IntentDecision(
                intent="SCHOOL_INFORMATION",
                confidence=0.95,
                language=language,
                resolved_mode="school",
                grade_level=grade,
                curriculum_scope=curriculum,
                reasoning="Explicit School Assistant mode selected by user.",
            )

        if requested_mode == "learning":
            if has_curriculum:
                intent: IntentCategory = "CURRICULUM_SPECIFIC"
                reason = "Explicit Learning mode with curriculum/textbook focus."
            elif has_academic or (is_follow_up and prior_intent == "ACADEMIC_LEARNING"):
                intent = "ACADEMIC_LEARNING"
                reason = "Explicit Learning mode with tutoring/problem-solving focus."
            else:
                intent = "GENERAL_KNOWLEDGE"
                reason = "Explicit Learning mode with general knowledge query."
            return IntentDecision(
                intent=intent,
                confidence=0.9,
                language=language,
                resolved_mode="learning",
                grade_level=grade,
                curriculum_scope=curriculum,
                reasoning=reason,
            )

        # Automatic 7-intent routing
        if has_school and has_academic:
            school_sq, learning_sq = _split_mixed_query(query)
            if school_sq and learning_sq:
                return IntentDecision(
                    intent="MIXED_QUERY",
                    confidence=0.89,
                    language=language,
                    resolved_mode="school",
                    grade_level=grade,
                    curriculum_scope=curriculum,
                    school_subquery=school_sq,
                    learning_subquery=learning_sq,
                    reasoning="Query combines both school-specific information and academic learning.",
                )

        # Follow-up inheritance from recent conversation context
        if is_follow_up and prior_intent and not (has_school and not has_academic):
            if prior_intent == "SCHOOL_INFORMATION" and not has_academic and not has_curriculum:
                return IntentDecision(
                    intent="SCHOOL_INFORMATION",
                    confidence=0.84,
                    language=language,
                    resolved_mode="school",
                    grade_level=grade,
                    curriculum_scope=curriculum,
                    reasoning="Follow-up resolved to SCHOOL_INFORMATION using prior conversation turns.",
                )
            if prior_intent == "CURRICULUM_SPECIFIC" and not has_school:
                return IntentDecision(
                    intent="CURRICULUM_SPECIFIC",
                    confidence=0.84,
                    language=language,
                    resolved_mode="learning",
                    grade_level=grade,
                    curriculum_scope=curriculum,
                    reasoning="Follow-up resolved to CURRICULUM_SPECIFIC using prior conversation turns.",
                )
            if prior_intent == "ACADEMIC_LEARNING" and not has_school:
                return IntentDecision(
                    intent="ACADEMIC_LEARNING",
                    confidence=0.84,
                    language=language,
                    resolved_mode="learning",
                    grade_level=grade,
                    curriculum_scope=curriculum,
                    reasoning="Follow-up resolved to ACADEMIC_LEARNING using prior conversation turns.",
                )

        if has_curriculum:
            return IntentDecision(
                intent="CURRICULUM_SPECIFIC",
                confidence=0.88,
                language=language,
                resolved_mode="learning",
                grade_level=grade,
                curriculum_scope=curriculum,
                reasoning="Query references curriculum, syllabus, textbook, or board exam blueprint.",
            )

        if has_school:
            return IntentDecision(
                intent="SCHOOL_INFORMATION",
                confidence=0.9,
                language=language,
                resolved_mode="school",
                grade_level=grade,
                curriculum_scope=curriculum,
                reasoning="Query asks for KalviNet Academy school-specific facts or policies.",
            )

        if has_academic:
            return IntentDecision(
                intent="ACADEMIC_LEARNING",
                confidence=0.87,
                language=language,
                resolved_mode="learning",
                grade_level=grade,
                curriculum_scope=curriculum,
                reasoning="Query requests academic tutoring, concept explanation, or problem solving.",
            )

        # Very vague short message with no clear domain signal
        if len(query.split()) <= 2 and not re.search(r"[0-9]", query) and not history:
            return IntentDecision(
                intent="CLARIFICATION_REQUIRED",
                confidence=0.72,
                language=language,
                resolved_mode="learning",
                clarification_question=_build_clarification(query.strip("?!. "), language),
                reasoning="Ultra-short query without clear school or academic context.",
            )

        return IntentDecision(
            intent="GENERAL_KNOWLEDGE",
            confidence=0.78,
            language=language,
            resolved_mode="learning",
            grade_level=grade,
            curriculum_scope=curriculum,
            reasoning="General educational or world-knowledge query.",
        )

    async def route(
        self,
        query: str,
        *,
        requested_mode: ChatMode = "auto",
        history: list[ProviderMessage] | None = None,
        timeout: float = 8.0,
    ) -> IntentDecision:
        """Classify user intent with mandatory safeguarding check first."""
        recent_history = list(history or [])[-6:]
        language = detect_language_tone(query)

        # Stage 1: Mandatory safety & child safeguarding gate (never bypassed by mode or LLM)
        safety = evaluate_safety(query, language=language)
        if safety.flagged:
            return IntentDecision(
                intent="SAFETY_SENSITIVE",
                confidence=1.0,
                language=language,
                resolved_mode="school",
                safety_response=safety.response,
                reasoning=safety.reason,
            )

        # Stage 2: Optional structured LLM classification with conversation context (auto mode only)
        if self._use_llm_classifier and self._provider is not None and requested_mode == "auto":
            context_summary = _last_user_context(recent_history) or "(new conversation)"
            prompt = (
                f"Recent user turns: {context_summary}\n"
                f"Latest user message: {query}\n"
                f"Detected language tone: {language}\n"
                "Return the structured JSON classification."
            )
            try:
                completion = await self._provider.generate(
                    [ProviderMessage(role="user", content=prompt)],
                    system_instruction=INTENT_CLASSIFIER_SYSTEM_PROMPT,
                    timeout=min(timeout, 8.0),
                    temperature=0.0,
                    max_tokens=220,
                )
                parsed = _parse_json_object(completion.content)
                intent_raw = str((parsed or {}).get("intent", "")).upper()
                if parsed and intent_raw in VALID_INTENTS:
                    intent_val: IntentCategory = intent_raw  # type: ignore[assignment]
                    if intent_val == "SAFETY_SENSITIVE":
                        fallback_safe = evaluate_safety("unsafe", language=language).response
                        return IntentDecision(
                            intent="SAFETY_SENSITIVE",
                            confidence=float(parsed.get("confidence", 0.9)),
                            language=language,
                            resolved_mode="school",
                            safety_response=fallback_safe,
                            reasoning=str(parsed.get("reasoning", "LLM safety classifier flag.")),
                            used_llm_classifier=True,
                        )
                    return IntentDecision(
                        intent=intent_val,
                        confidence=max(0.0, min(1.0, float(parsed.get("confidence", 0.8)))),
                        language=language,
                        resolved_mode=_intent_to_mode(intent_val),
                        grade_level=parsed.get("grade_level"),
                        curriculum_scope=parsed.get("curriculum_scope"),
                        school_subquery=parsed.get("school_subquery"),
                        learning_subquery=parsed.get("learning_subquery"),
                        clarification_question=parsed.get("clarification_question")
                        or (
                            _build_clarification(query, language)
                            if intent_val == "CLARIFICATION_REQUIRED"
                            else None
                        ),
                        reasoning=str(parsed.get("reasoning", "Classified by structured LLM router.")),
                        used_llm_classifier=True,
                    )
            except Exception:
                # Fall back cleanly to context-aware deterministic classifier
                pass

        return self._heuristic_classify(
            query,
            language=language,
            requested_mode=requested_mode,
            history=recent_history,
        )

"""High-level General Educational Intelligence coordinator for Kalvi AI."""

from dataclasses import dataclass

from app.learning.calculator import CalculationResult, try_verify_arithmetic
from app.learning.pedagogy import (
    build_educational_system_instruction,
    detect_teaching_mode,
    is_time_sensitive_query,
    is_unsafe_programming_request,
    resolve_grade_band,
)
from app.learning.subjects import SubjectSpec, detect_subject_area
from app.providers.base import ProviderMessage

SAFE_PROGRAMMING_REFUSAL = (
    "**Safe Learning Notice:** I cannot write malware, keyloggers, exploit code, or security-bypass scripts. "
    "I would be glad to teach you safe Python fundamentals, cybersecurity defense concepts, loops, functions, "
    "or algorithms for your school coursework instead!"
)

LIVE_INFO_UNAVAILABLE_PREFIX = (
    "**Live Information Notice:** Real-time web verification is currently unavailable, so I cannot confirm "
    "the very latest dates, scores, news, or current officeholders as verified facts. Here is general background "
    "context only — please verify recent updates on official portals.\n\n"
)


@dataclass(frozen=True)
class LearningPlan:
    subject: SubjectSpec
    grade_band: str
    teaching_mode: str
    calculation: CalculationResult | None
    is_time_sensitive: bool
    time_sensitive_unavailable: bool
    system_instruction: str
    safety_refusal: str | None = None


class EducationalIntelligenceService:
    """Prepares age-appropriate, verified, subject-aware tutoring plans for LKG–Class 12."""

    def build_plan(
        self,
        query: str,
        *,
        language: str,
        history: list[ProviderMessage] | None = None,
        explicit_grade: str | None = None,
        explicit_teaching_mode: str | None = None,
        rag_context: str = "",
        web_context: str = "",
        web_search_configured: bool = False,
        curriculum_specific: bool = False,
    ) -> LearningPlan:
        subject = detect_subject_area(query, history=history)
        grade_band = resolve_grade_band(query, explicit_grade=explicit_grade, history=history)
        teaching_mode = detect_teaching_mode(query, explicit_mode=explicit_teaching_mode)

        if is_unsafe_programming_request(query):
            return LearningPlan(
                subject=subject,
                grade_band=grade_band,
                teaching_mode="programming_safe",
                calculation=None,
                is_time_sensitive=False,
                time_sensitive_unavailable=False,
                system_instruction="",
                safety_refusal=SAFE_PROGRAMMING_REFUSAL,
            )

        calculation = (
            try_verify_arithmetic(query)
            if subject.id in ("mathematics", "physics", "chemistry", "general_knowledge", "logical_reasoning")
            else None
        )

        time_sensitive = is_time_sensitive_query(query)
        time_sensitive_unavailable = time_sensitive and not bool(web_context) and not web_search_configured

        system_instruction = build_educational_system_instruction(
            subject=subject,
            grade_band=grade_band,
            teaching_mode=teaching_mode,
            language=language,
            calculation=calculation,
            rag_context=rag_context,
            web_context=web_context,
            time_sensitive_unavailable=time_sensitive_unavailable,
            curriculum_specific=curriculum_specific,
        )

        return LearningPlan(
            subject=subject,
            grade_band=grade_band,
            teaching_mode=teaching_mode,
            calculation=calculation,
            is_time_sensitive=time_sensitive,
            time_sensitive_unavailable=time_sensitive_unavailable,
            system_instruction=system_instruction,
        )

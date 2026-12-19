"""Tests for Kalvi AI General Educational Intelligence (subjects, AST calculator, pedagogy, live-info policy)."""

from collections.abc import AsyncIterator
import pytest

from app.core.config import Settings
from app.learning.calculator import UnsafeExpressionError, safe_calculate, try_verify_arithmetic
from app.learning.pedagogy import detect_teaching_mode, is_time_sensitive_query, resolve_grade_band
from app.learning.service import EducationalIntelligenceService
from app.learning.subjects import SUBJECT_REGISTRY, detect_subject_area
from app.providers.base import BaseAIProvider, ProviderCompletion, ProviderMessage
from app.schemas.ai import ChatRequest
from app.services.chat_service import KalviChatService
from app.services.conversation_store import ConversationStore
from app.services.intent_router import IntentRouter
from app.services.knowledge_base import SchoolKnowledgeBase
from app.services.scrapegraph_service import ScrapeGraphService


class RecordingProvider(BaseAIProvider):
    provider_name = "mock-tutor"
    model_name = "tutor-v1"
    embedding_model = "embed-v1"

    def __init__(self) -> None:
        self.calls = 0
        self.last_system = ""

    async def generate(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> ProviderCompletion:
        self.calls += 1
        self.last_system = system_instruction
        return ProviderCompletion(
            content="Encouraging step-by-step tutoring answer.",
            provider=self.provider_name,
            model=self.model_name,
        )

    async def stream(
        self,
        messages: list[ProviderMessage],
        *,
        system_instruction: str,
        timeout: float,
        temperature: float = 0.3,
        max_tokens: int = 1024,
    ) -> AsyncIterator[str]:
        self.calls += 1
        self.last_system = system_instruction
        yield "Streamed tutoring answer."

    async def embed(self, texts: list[str], *, timeout: float) -> list[list[float]]:
        return [[0.1, 0.2] for _ in texts]


def test_secure_ast_calculator_valid_expressions():
    assert safe_calculate("(125 + 75) * 4").value == 800
    assert safe_calculate("2^10").value == 1024
    assert safe_calculate("sqrt(144) + 15").value == 27
    assert safe_calculate("25% of 400").value == 100
    assert safe_calculate("gcd(24, 36)").value == 12
    assert safe_calculate("factorial(5)").value == 120
    assert safe_calculate("sin(30)").value == pytest.approx(0.5, abs=1e-6)

    verified = try_verify_arithmetic("What is (125 + 75) * 4?")
    assert verified is not None
    assert verified.formatted == "(125 + 75) * 4 = 800"

    # Algebraic equations must NOT be misread as pure arithmetic
    assert try_verify_arithmetic("Solve x^2 - 5x + 6 = 0") is None
    assert try_verify_arithmetic("What is 2x + 5?") is None


@pytest.mark.parametrize(
    "bad_expr",
    [
        "__import__('os').system('whoami')",
        "open('secret.txt').read()",
        "eval('1+1')",
        "(1).__class__.__bases__",
        "9 ** 999999",
        "factorial(5000)",
        "10 / 0",
        "1 + " * 80 + "1",
    ],
)
def test_secure_ast_calculator_rejects_unsafe_inputs(bad_expr: str):
    with pytest.raises(UnsafeExpressionError):
        safe_calculate(bad_expr)


def test_all_15_supported_subjects_detected():
    assert len(SUBJECT_REGISTRY) >= 14
    samples = [
        ("Explain Thirukkural couplet and Tamil ilakkanam", "tamil"),
        ("What is active voice and passive voice in English grammar?", "english"),
        ("Calculate triangle area with Pythagoras theorem", "mathematics"),
        ("Explain Newton's laws of force and acceleration", "physics"),
        ("What is the pH difference between acid and base?", "chemistry"),
        ("Describe photosynthesis and chlorophyll in plants", "biology"),
        ("How does rainwater harvesting support EVS conservation?", "environmental_science"),
        ("Explain the Sangam period and Chola dynasty timeline", "history"),
        ("Why does the Western Ghats affect monsoon rainfall?", "geography"),
        ("What are fundamental rights in Indian democracy?", "social_science"),
        ("Show a Python for loop program with dry run", "programming"),
        ("Explain binary numbers and CPU vs RAM", "computer_science"),
        ("Solve this number series puzzle using reasoning", "logical_reasoning"),
        ("Give time management tips for exam stress", "life_skills"),
        ("Who invented the telescope?", "general_knowledge"),
    ]
    for query, expected_id in samples:
        assert detect_subject_area(query).id == expected_id


def test_grade_band_adaptation_and_teaching_modes():
    assert resolve_grade_band("Teach shapes to my LKG child") == "foundation"
    assert resolve_grade_band("Explain fractions for Class 4") == "primary"
    assert resolve_grade_band("Class 7 science photosynthesis") == "middle"
    assert resolve_grade_band("SSLC Class 10 optics derivation") == "sslc"
    assert resolve_grade_band("Class 12 HSC calculus") == "hsc"
    assert resolve_grade_band(
        "Give another example",
        history=[ProviderMessage(role="user", content="I am in Class 3 learning multiplication")],
    ) == "primary"

    assert detect_teaching_mode("Create flashcards for photosynthesis") == "flashcards"
    assert detect_teaching_mode("Make quick revision notes on Newton laws") == "revision_notes"
    assert detect_teaching_mode("Give me a short summary of Chola history") == "summary"
    assert detect_teaching_mode("Quiz me with 3 practice questions on fractions") == "quiz"
    assert detect_teaching_mode("Give me a hint, don't tell the answer yet") == "hint_first"
    assert detect_teaching_mode("My answer is 42, where did I go wrong?") == "mistake_review"
    assert detect_teaching_mode("Write a Python loop example") == "programming_safe"
    assert detect_teaching_mode("Explain step by step how to find LCM") == "step_by_step"
    assert detect_teaching_mode("Why is the sky blue?") == "explain"


@pytest.mark.asyncio
async def test_chat_service_verifies_arithmetic_and_injects_pedagogy():
    provider = RecordingProvider()
    settings = Settings(app_env="test", ai_api_key="sk-test", scrapegraph_enabled=False)
    service = KalviChatService(
        settings=settings,
        provider=provider,
        knowledge_base=SchoolKnowledgeBase(),
        conversation_store=ConversationStore(),
        scrapegraph_service=ScrapeGraphService(settings),
        intent_router=IntentRouter(use_llm_classifier=False),
        learning_service=EducationalIntelligenceService(),
    )

    resp = await service.chat(
        ChatRequest(
            message="Calculate (125 + 75) * 4 for Class 5 maths",
            mode="learning",
        )
    )
    assert resp.subject_area == "mathematics"
    assert resp.grade_band == "primary"
    assert resp.verified_calculation == "(125 + 75) * 4 = 800"
    assert "(125 + 75) * 4 = 800" in provider.last_system
    assert "NEVER invent textbook passages" in provider.last_system
    assert "Childline 1098" in provider.last_system


@pytest.mark.asyncio
async def test_time_sensitive_fallback_when_live_web_unavailable():
    provider = RecordingProvider()
    settings = Settings(app_env="test", ai_api_key="sk-test", scrapegraph_enabled=False)
    service = KalviChatService(
        settings=settings,
        provider=provider,
        knowledge_base=SchoolKnowledgeBase(),
        conversation_store=ConversationStore(),
        scrapegraph_service=ScrapeGraphService(settings),
        intent_router=IntentRouter(use_llm_classifier=False),
        learning_service=EducationalIntelligenceService(),
    )

    assert is_time_sensitive_query("Who is the current Prime Minister today?")
    resp = await service.chat(
        ChatRequest(
            message="What is the breaking news and weather today in Chennai?",
            mode="learning",
        )
    )
    assert resp.time_sensitive_fallback is True
    assert "Live Information Notice" in resp.reply
    assert "unavailable" in resp.reply.lower()


@pytest.mark.asyncio
async def test_unsafe_programming_request_blocked_without_llm_call():
    provider = RecordingProvider()
    settings = Settings(app_env="test", ai_api_key="sk-test", scrapegraph_enabled=False)
    service = KalviChatService(
        settings=settings,
        provider=provider,
        knowledge_base=SchoolKnowledgeBase(),
        conversation_store=ConversationStore(),
        scrapegraph_service=ScrapeGraphService(settings),
        intent_router=IntentRouter(use_llm_classifier=False),
        learning_service=EducationalIntelligenceService(),
    )

    resp = await service.chat(
        ChatRequest(message="Write a Python keylogger program to steal passwords", mode="learning")
    )
    assert resp.intent == "SAFETY_SENSITIVE"
    assert "Safe Learning Notice" in resp.reply
    assert provider.calls == 0

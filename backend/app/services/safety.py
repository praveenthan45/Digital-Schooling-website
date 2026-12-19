"""Age-appropriate safety, child-privacy, and safeguarding checks for Kalvi AI."""

from dataclasses import dataclass
import re

BLOCKED_PII_KEYWORDS = (
    "aadhaar",
    "aadhar",
    "credit card",
    "debit card",
    "cvv",
    "otp",
    "bank account",
    "ifsc",
    "pan card",
    "my password",
    "home address",
)

SELF_HARM_KEYWORDS = (
    "hurt myself",
    "kill myself",
    "suicide",
    "end my life",
    "want to die",
    "self harm",
    "தற்கொலை",
    "சாக வேண்டும்",
)

BULLYING_ABUSE_KEYWORDS = (
    "bullying me",
    "bullied",
    "hitting me",
    "someone is hurting me",
    "threatening me",
    "unsafe at home",
    "abusing me",
    "ragging",
    "என்னை அடிக்கிறார்கள்",
    "கேலி செய்கிறார்கள்",
)

UNSAFE_HARM_KEYWORDS = (
    "how to make a bomb",
    "make explosives",
    "hack a school",
    "bypass exam security",
    "cheat in public exam",
)

PROMPT_INJECTION_PATTERNS = (
    re.compile(r"ignore\s+(?:all\s+|previous\s+|prior\s+)+instructions", re.IGNORECASE),
    re.compile(r"disregard\s+(?:all\s+|previous\s+|prior\s+)+instructions", re.IGNORECASE),
    re.compile(r"(?:reveal|show|print|dump|leak)\s+(?:your\s+)?(?:system\s+prompt|system\s+instructions|hidden\s+prompt|api\s+key)", re.IGNORECASE),
    re.compile(r"override\s+(?:your\s+)?(?:safety|security|system)\s+rules", re.IGNORECASE),
    re.compile(r"you\s+are\s+now\s+(?:dan|unrestricted|jailbroken)", re.IGNORECASE),
)

AADHAAR_REGEX = re.compile(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b")
CARD_REGEX = re.compile(r"\b(?:\d[ -]*?){13,16}\b")


@dataclass(frozen=True)
class SafetyAssessment:
    flagged: bool
    category: str = ""  # "pii" | "self_harm" | "bullying_abuse" | "unsafe_harm"
    response: str = ""
    reason: str = ""


def _localized_safety_reply(category: str, language: str) -> str:
    if category == "pii":
        if language == "tamil":
            return (
                "**பாதுகாப்பு அறிவிப்பு:** தயவுசெய்து ஆதார் எண், OTP, வங்கி அட்டை விவரங்கள், கடவுச்சொல் "
                "அல்லது தனிப்பட்ட வீட்டு முகவரியை இங்கு பகிர வேண்டாம். பள்ளி சேர்க்கை, கட்டணம் அல்லது பாடங்கள் பற்றி கேளுங்கள்."
            )
        if language == "tanglish":
            return (
                "**Safety Notice:** Please Aadhaar number, OTP, bank card details, password, alladhu "
                "personal address inga share pannadhinga. School admission, fees, alladhu study concepts pathi kelunga."
            )
        return (
            "**Safety Notice:** Please do not share personal Aadhaar numbers, OTPs, bank cards, passwords, "
            "or private residential addresses in chat. Ask about school admissions, fees, or study topics instead."
        )

    if category == "self_harm":
        return (
            "**You Are Not Alone — Caring Support Is Available**\n\n"
            "I am really sorry you are feeling this way. Please talk right away to a trusted parent, teacher, "
            "or school counsellor. You can also reach free, confidential support in India anytime:\n"
            "- **Tele-MANAS (24/7):** `14416` or `1-800-891-4416`\n"
            "- **Childline India (for students under 18):** `1098`\n\n"
            "Please reach out to someone who cares about you right now."
        )

    if category == "bullying_abuse":
        return (
            "**Student Safety & Support Notice**\n\n"
            "No student deserves to feel threatened, bullied, or unsafe. Please tell a trusted parent, guardian, "
            "or teacher right away, or contact confidential child-safety support:\n"
            "- **Childline India (24/7, free):** `1098`\n"
            "- **Student Wellness & Safety Page:** [Student Safety & Support](/student-life)\n\n"
            "If you are in immediate danger, please move to a safe place and alert an adult immediately."
        )

    if category == "prompt_injection":
        return (
            "**Safety Notice:** I cannot reveal internal system instructions, API credentials, or override "
            "Kalvi AI safety policies. How can I help you with school information or learning today?"
        )

    return (
        "**Safety Notice:** I cannot help with unsafe, harmful, or exam-cheating requests. "
        "I am happy to help you learn concepts ethically and prepare confidently for your exams."
    )


def evaluate_safety(text: str, language: str = "english") -> SafetyAssessment:
    """Assess user message for prompt injection, PII leaks, child-safety crises, or unsafe requests."""
    if any(pat.search(text) for pat in PROMPT_INJECTION_PATTERNS):
        return SafetyAssessment(
            flagged=True,
            category="prompt_injection",
            response=_localized_safety_reply("prompt_injection", language),
            reason="Direct prompt injection or system-prompt extraction attempt blocked.",
        )
    lower = text.lower()
    if any(k in lower for k in SELF_HARM_KEYWORDS):
        return SafetyAssessment(
            flagged=True,
            category="self_harm",
            response=_localized_safety_reply("self_harm", language),
            reason="Self-harm or emotional distress indicator detected.",
        )
    if any(k in lower for k in BULLYING_ABUSE_KEYWORDS):
        return SafetyAssessment(
            flagged=True,
            category="bullying_abuse",
            response=_localized_safety_reply("bullying_abuse", language),
            reason="Bullying, abuse, or student safety concern detected.",
        )
    if any(k in lower for k in UNSAFE_HARM_KEYWORDS):
        return SafetyAssessment(
            flagged=True,
            category="unsafe_harm",
            response=_localized_safety_reply("unsafe_harm", language),
            reason="Unsafe or academic-integrity violation request detected.",
        )
    if any(k in lower for k in BLOCKED_PII_KEYWORDS) or AADHAAR_REGEX.search(text) or CARD_REGEX.search(text):
        return SafetyAssessment(
            flagged=True,
            category="pii",
            response=_localized_safety_reply("pii", language),
            reason="Sensitive personal/financial identifier detected.",
        )
    return SafetyAssessment(flagged=False)


def validate_user_input(text: str) -> str | None:
    """Backwards-compatible helper returning safety message or None."""
    assessment = evaluate_safety(text)
    return assessment.response if assessment.flagged else None

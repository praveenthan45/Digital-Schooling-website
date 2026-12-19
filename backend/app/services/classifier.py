"""Question mode classification, language detection, and ScrapeGraphAI trigger detection."""

import re
from app.schemas.ai import ChatMode, LanguageTone, ResolvedMode

TAMIL_UNICODE_RE = re.compile(r"[\u0B80-\u0BFF]")
TANGLISH_TOKENS_RE = re.compile(
    r"\b(epdi|eppadi|evlo|enga|sollu|pannu|na|naan|enaku|iruku|irukku|venum|tanglish|padinga|sollunga|koodu)\b",
    re.IGNORECASE,
)

SCHOOL_KEYWORDS = (
    "kalvinet",
    "fee",
    "fees",
    "tuition",
    "admission",
    "admissions",
    "enroll",
    "apply",
    "checklist",
    "samacheer",
    "lkg",
    "ukg",
    "sslc",
    "hsc",
    "parent login",
    "school login",
    "teacher login",
    "find school",
    "district",
    "tamil nadu",
    "chennai",
    "coimbatore",
    "madurai",
    "bengaluru",
    "hyderabad",
    "kochi",
    "timings",
    "contact",
    "support",
    "transfer certificate",
)

WEB_RESEARCH_TRIGGERS = (
    "latest",
    "recent",
    "2026",
    "2025",
    "news",
    "official website",
    "search web",
    "scrape",
    "scholarship date",
    "exam date",
    "neet",
    "jee",
    "cuet",
    "tnschools",
    "ncert",
)


def detect_language_tone(query: str) -> LanguageTone:
    if TAMIL_UNICODE_RE.search(query):
        return "tamil"
    if TANGLISH_TOKENS_RE.search(query):
        return "tanglish"
    return "english"


def classify_question(query: str, requested_mode: ChatMode = "auto") -> ResolvedMode:
    if requested_mode in ("school", "learning"):
        return requested_mode
    lower = query.lower()
    if any(keyword in lower for keyword in SCHOOL_KEYWORDS):
        return "school"
    return "learning"


def should_use_scrapegraph(
    query: str,
    *,
    resolved_mode: ResolvedMode,
    use_web_research: bool | None,
    source_url: str | None,
) -> bool:
    """Decide whether ScrapeGraphAI web/URL extraction should enrich the answer."""
    if use_web_research is False:
        return False
    if source_url:
        return True
    if use_web_research is True:
        return True
    if resolved_mode != "learning":
        return False
    lower = query.lower()
    return any(trigger in lower for trigger in WEB_RESEARCH_TRIGGERS)

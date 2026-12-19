"""Content extractors for approved React source files, rendered HTML, PDF, and text documents."""

from datetime import datetime, timezone
from pathlib import Path
import re
from typing import Any
from bs4 import BeautifulSoup

from app.rag.chunker import SourceDocument, normalize_text
from app.rag.security import is_path_allowed, is_route_allowed, redact_sensitive_patterns

# Explicit allowlist mapping approved public KalviNet Academy source files to canonical routes/categories.
# Private dashboards, LMS, auth modals, enroll forms, and navigation menus are intentionally excluded.
APPROVED_REACT_SOURCES: tuple[dict[str, str], ...] = (
    {
        "rel_path": "src/config/brand.config.js",
        "document_id": "school-brand-contact",
        "page_title": "KalviNet Academy Overview & Contact Details",
        "url": "/contact",
        "category": "contact_policies",
        "section": "Identity & Contact",
    },
    {
        "rel_path": "src/config/curricula.config.js",
        "document_id": "school-curricula-registry",
        "page_title": "Indian Curricula & Tamil-Medium Framework",
        "url": "/academics/curriculum",
        "category": "curriculum",
        "section": "Curricula Registry",
    },
    {
        "rel_path": "src/mockData/homeSections.js",
        "document_id": "school-homepage",
        "page_title": "KalviNet Academy Homepage Overview",
        "url": "/",
        "category": "homepage",
        "section": "Homepage Highlights",
    },
    {
        "rel_path": "src/mockData/programs.js",
        "document_id": "school-academic-programs",
        "page_title": "Academic Programs (LKG to Class 12)",
        "url": "/academics/programs",
        "category": "programs",
        "section": "Grade Bands & Fees",
    },
    {
        "rel_path": "src/mockData/curricula.js",
        "document_id": "school-curriculum-details",
        "page_title": "Tamil Nadu Samacheer Kalvi Curriculum & Methodology",
        "url": "/academics/curriculum",
        "category": "curriculum",
        "section": "Teaching Methodology",
    },
    {
        "rel_path": "src/mockData/admissions.js",
        "document_id": "school-admissions-fees",
        "page_title": "Admissions Procedure, Eligibility, Fee Schedule & Calendar",
        "url": "/admissions",
        "category": "admissions_fees",
        "section": "Admissions & INR Fees",
    },
    {
        "rel_path": "src/mockData/faqs.js",
        "document_id": "school-faqs",
        "page_title": "Frequently Asked Questions (FAQs)",
        "url": "/faq",
        "category": "faq",
        "section": "Parent & Student FAQs",
    },
    {
        "rel_path": "src/mockData/parentsTeachers.js",
        "document_id": "school-parents-teachers",
        "page_title": "Teachers & Parent Learning Partner Resources",
        "url": "/parents-teachers",
        "category": "teachers_parents",
        "section": "Educators & Parent Resources",
    },
    {
        "rel_path": "src/mockData/studentLife.js",
        "document_id": "school-student-life",
        "page_title": "Student Life, Clubs & Cultural Activities",
        "url": "/student-life",
        "category": "student_life",
        "section": "Student Life",
    },
    {
        "rel_path": "src/mockData/schools.js",
        "document_id": "school-partner-directory",
        "page_title": "South India Partner Schools Directory",
        "url": "/find-school",
        "category": "schools_directory",
        "section": "Regional Schools",
    },
    {
        "rel_path": "src/mockData/sectionPages.js",
        "document_id": "school-about-policies-pages",
        "page_title": "About Us, Academic Policies, Schedules & Teaching Methodology",
        "url": "/about",
        "category": "about_policies",
        "section": "Public Section Pages",
    },
    {
        "rel_path": "src/mockData/learningServices.js",
        "document_id": "school-learning-services",
        "page_title": "Tutoring, Doubt-Clearing & Learning Services",
        "url": "/learning-services",
        "category": "learning_services",
        "section": "Learning Services",
    },
    {
        "rel_path": "src/mockData/supplementaryServices.js",
        "document_id": "school-supplementary-services",
        "page_title": "Supplementary Programs, Career Guidance & Wellness",
        "url": "/learning-services",
        "category": "student_life",
        "section": "Supplementary Services",
    },
    {
        "rel_path": "src/mockData/academicDiscovery.js",
        "document_id": "school-academic-discovery",
        "page_title": "Academic Pathways & Grade Discovery",
        "url": "/academics",
        "category": "programs",
        "section": "Academic Discovery",
    },
    {
        "rel_path": "src/mockData/regionalDiscovery.js",
        "document_id": "school-regional-discovery",
        "page_title": "South India Regional Coverage & Districts",
        "url": "/find-school",
        "category": "schools_directory",
        "section": "Regional Discovery",
    },
    {
        "rel_path": "src/pages/AboutPage.jsx",
        "document_id": "page-about-us",
        "page_title": "About KalviNet Academy",
        "url": "/about",
        "category": "about_policies",
        "section": "About Us Page",
    },
    {
        "rel_path": "src/pages/ContactPage.jsx",
        "document_id": "page-contact",
        "page_title": "Contact & Support Information",
        "url": "/contact",
        "category": "contact_policies",
        "section": "Contact Page",
    },
)

IMPORT_LINE_RE = re.compile(r"^\s*import\s+.*?;?\s*$", re.MULTILINE)
BLOCK_COMMENT_RE = re.compile(r"/\*[\s\S]*?\*/")
LINE_COMMENT_RE = re.compile(r"//[^\n]*")
TAILWIND_CLASS_RE = re.compile(r'\bclassName\s*=\s*(?:"[^"]*"|\'[^\']*\'|\{`[^`]*`\})')
IMAGE_IMPORT_PROP_RE = re.compile(
    r"\b(?:image|img|avatar|photo|icon|src|thumbnail|bg|gradient|color|borderColor|badgeColor|accentColor)\s*:\s*[^,\n}]+",
    re.IGNORECASE,
)


def _file_iso_date(path: Path) -> str:
    try:
        ts = path.stat().st_mtime
        return datetime.fromtimestamp(ts, tz=timezone.utc).date().isoformat()
    except OSError:
        return datetime.now(tz=timezone.utc).date().isoformat()


def _extract_readable_from_js_source(raw_js: str) -> str:
    """Convert JS data modules into structured Markdown-like text without code syntax noise."""
    text = BLOCK_COMMENT_RE.sub("", raw_js)
    text = LINE_COMMENT_RE.sub("", text)
    text = IMPORT_LINE_RE.sub("", text)
    text = IMAGE_IMPORT_PROP_RE.sub("", text)

    # Convert `export const NAME =` into readable headings
    text = re.sub(
        r"\bexport\s+const\s+([A-Z][A-Z0-9_]+)\s*=",
        lambda m: f"\n\n## {m.group(1).replace('_', ' ').title()}\n",
        text,
    )
    # Remove trailing JS syntax scaffolding while keeping keys, labels, Tamil text, and numeric fees
    text = re.sub(r"export\s+const\s+\w+\s*=\s*\([^)]*\)\s*=>[\s\S]*?;", "", text)
    text = re.sub(r"export\s+default\s+[\s\S]*?;", "", text)
    text = re.sub(r"^\s*id\s*:\s*['\"][^'\"]+['\"]\s*,?\s*$", "", text, flags=re.MULTILINE)
    text = re.sub(r"^\s*(?:to|href|slug)\s*:\s*['\"]([^'\"]+)['\"]\s*,?\s*$", r"Link: \1", text, flags=re.MULTILINE)
    text = re.sub(r"\b([a-zA-Z][a-zA-Z0-9_]*)\s*:\s*", lambda m: f"\n{m.group(1)}: ", text)
    text = text.replace("{", "\n").replace("}", "\n").replace("[", "").replace("]", "")
    text = text.replace("'", "").replace('"', "").replace("`", "").replace(";", "")
    text = re.sub(r",\s*$", "", text, flags=re.MULTILINE)
    text = re.sub(r"^\s*:\s*", "", text, flags=re.MULTILINE)

    # Clean up key labels like `annualFeeINR: 14000` -> `Annual Fee INR: 14000`
    readable_lines: list[str] = []
    for line in text.split("\n"):
        cleaned = line.strip()
        if not cleaned or cleaned in ("(", ")", "=>", ","):
            continue
        if cleaned.startswith("## "):
            readable_lines.append("")
            readable_lines.append(cleaned)
            continue
        if re.match(r"^(?:route|path)\s*:\s*/", cleaned, re.IGNORECASE):
            readable_lines.append(cleaned)
            continue
        # Drop pure variable identifier references leftover from icon imports
        if re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", cleaned):
            continue
        readable_lines.append(cleaned)

    return redact_sensitive_patterns(normalize_text("\n".join(readable_lines)))


def _extract_readable_from_jsx_page(raw_jsx: str) -> str:
    """Extract visible headings, paragraphs, and copy from approved public React JSX pages."""
    text = BLOCK_COMMENT_RE.sub("", raw_jsx)
    text = IMPORT_LINE_RE.sub("", text)
    text = TAILWIND_CLASS_RE.sub("", text)

    # Isolate JSX return block if present
    return_match = re.search(r"return\s*\(([\s\S]*)\)\s*;\s*\}\s*$", text)
    body = return_match.group(1) if return_match else text
    body = re.sub(r"<[A-Za-z0-9_.]+\s*[^>]*?/>", " ", body)
    body = re.sub(r"</?(?:h1|h2|h3)\b[^>]*>", "\n## ", body)
    body = re.sub(r"</?(?:p|li|section|div|article)\b[^>]*>", "\n", body)
    body = re.sub(r"<[^>]+>", " ", body)
    body = re.sub(r"\{[^{}]{0,120}\}", " ", body)
    body = re.sub(r"\{[^}]*\}", " ", body)
    body = body.replace("&amp;", "&").replace("&nbsp;", " ")

    lines = []
    for line in body.split("\n"):
        s = re.sub(r"\s+", " ", line).strip()
        if s == "##" or len(s) < 3:
            continue
        lines.append(s)
    return redact_sensitive_patterns(normalize_text("\n".join(lines)))


def clean_html_document(
    html: str,
    *,
    document_id: str,
    page_title: str,
    url: str,
    category: str = "general_web",
    updated_date: str | None = None,
    source_path: str = "",
) -> SourceDocument | None:
    """Strip navigation, footer, scripts, styles, and boilerplate from rendered HTML."""
    if not is_route_allowed(url) or (source_path and not is_path_allowed(source_path)):
        return None

    soup = BeautifulSoup(html, "html.parser")
    for tag in soup.select("script, style, noscript, nav, footer, header, aside, svg, iframe, form"):
        tag.decompose()
    for role_el in soup.select('[role="navigation"], [role="banner"], [role="contentinfo"]'):
        role_el.decompose()

    if not page_title and soup.title and soup.title.string:
        page_title = soup.title.string.strip()

    main = soup.find("main") or soup.find("article") or soup.body or soup
    blocks: list[str] = []
    for el in main.find_all(["h1", "h2", "h3", "h4", "p", "li"]):
        txt = el.get_text(" ", strip=True)
        if not txt:
            continue
        if el.name in ("h1", "h2", "h3"):
            blocks.append(f"\n## {txt}")
        elif el.name == "li":
            blocks.append(f"- {txt}")
        else:
            blocks.append(txt)

    content = redact_sensitive_patterns(normalize_text("\n\n".join(blocks)))
    if not content:
        return None

    return SourceDocument(
        document_id=document_id,
        page_title=page_title or "KalviNet Academy Page",
        url=url,
        category=category,
        content=content,
        updated_date=updated_date or datetime.now(tz=timezone.utc).date().isoformat(),
        source_type="html",
        source_path=source_path,
    )


def extract_approved_react_sources(source_root: Path) -> list[SourceDocument]:
    """Load approved public React source content files strictly via allowlist + security checks."""
    documents: list[SourceDocument] = []
    for entry in APPROVED_REACT_SOURCES:
        rel_path = entry["rel_path"]
        url = entry["url"]
        if not is_path_allowed(rel_path) or not is_route_allowed(url):
            continue
        full_path = source_root / rel_path
        if not full_path.exists() or not full_path.is_file():
            continue
        raw = full_path.read_text(encoding="utf-8", errors="ignore")
        if full_path.suffix.lower() == ".jsx":
            content = _extract_readable_from_jsx_page(raw)
        else:
            content = _extract_readable_from_js_source(raw)
        if len(content) < 40:
            continue
        documents.append(
            SourceDocument(
                document_id=entry["document_id"],
                page_title=entry["page_title"],
                url=url,
                category=entry["category"],
                content=content,
                updated_date=_file_iso_date(full_path),
                source_type="react_source",
                source_path=rel_path,
                section=entry["section"],
            )
        )
    return documents


def extract_approved_pdf_and_text_docs(docs_dir: Path) -> list[SourceDocument]:
    """Extract text from approved .pdf, .txt, and .md documents stored in docs_dir."""
    if not docs_dir.exists() or not docs_dir.is_dir():
        return []

    documents: list[SourceDocument] = []
    for path in sorted(docs_dir.rglob("*")):
        if not path.is_file():
            continue
        rel = str(path.relative_to(docs_dir)).replace("\\", "/")
        if not is_path_allowed(rel):
            continue
        suffix = path.suffix.lower()
        if suffix not in (".pdf", ".txt", ".md"):
            continue

        slug = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-") or "document"
        doc_id = f"doc-{slug}"

        if suffix == ".pdf":
            from pypdf import PdfReader

            reader = PdfReader(str(path))
            pages = []
            for idx, page in enumerate(reader.pages, start=1):
                page_txt = (page.extract_text() or "").strip()
                if page_txt:
                    pages.append(f"## Page {idx}\n{page_txt}")
            content = redact_sensitive_patterns(normalize_text("\n\n".join(pages)))
            source_type = "pdf"
        else:
            raw = path.read_text(encoding="utf-8", errors="ignore")
            content = redact_sensitive_patterns(normalize_text(raw))
            source_type = "text"

        if len(content) < 25:
            continue

        documents.append(
            SourceDocument(
                document_id=doc_id,
                page_title=path.stem.replace("_", " ").replace("-", " ").title(),
                url=f"/documents/{rel}",
                category="approved_documents",
                content=content,
                updated_date=_file_iso_date(path),
                source_type=source_type,
                source_path=rel,
                section="Approved Document",
            )
        )
    return documents

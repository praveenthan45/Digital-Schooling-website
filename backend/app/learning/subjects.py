"""Subject taxonomy covering all Kalvi AI supported learning areas (LKG–Class 12)."""

from dataclasses import dataclass

from app.providers.base import ProviderMessage


@dataclass(frozen=True)
class SubjectSpec:
    id: str
    label: str
    keywords: tuple[str, ...]
    analogy_hint: str


SUBJECT_REGISTRY: tuple[SubjectSpec, ...] = (
    SubjectSpec(
        id="tamil",
        label="Tamil Language Learning",
        keywords=("thirukkural", "ilakkanam", "ilakkiyam", "uyir", "mei", "sandhi", "tamil grammar", "தமிழ்", "இலக்கணம்", "திருக்குறள்", "செய்யுள்", "வழக்காறு"),
        analogy_hint="Use natural everyday Tamil examples, Thirukkural couplets when appropriate, and clear grammar breakdowns.",
    ),
    SubjectSpec(
        id="english",
        label="English Language Learning",
        keywords=("tense", "verb", "noun", "adjective", "grammar", "essay", "letter writing", "vocabulary", "synonym", "antonym", "active voice", "passive voice", "phonics", "punctuation", "comprehension"),
        analogy_hint="Include bilingual Tamil-to-English bridge clues when helpful, short sentence pairs, and pronunciation tips.",
    ),
    SubjectSpec(
        id="mathematics",
        label="Mathematics",
        keywords=("math", "maths", "algebra", "geometry", "trigonometry", "calculus", "equation", "quadratic", "fraction", "decimal", "percentage", "ratio", "triangle", "circle", "matrix", "probability", "statistics", "pythagoras", "sqrt", "calculate", "gcd", "lcm", "multiplication", "division", "கணிதம்", "கணக்கு", "சூத்திரம்", "முக்கோணம்"),
        analogy_hint="Show clear step-by-step derivations using KaTeX ($...$ / $$...$$), real-world Indian shopping/travel/cricket examples, and verify arithmetic accurately.",
    ),
    SubjectSpec(
        id="physics",
        label="Physics",
        keywords=("physics", "newton", "force", "velocity", "acceleration", "gravity", "optics", "light", "mirror", "lens", "electricity", "ohm", "current", "voltage", "resistance", "magnetism", "momentum", "pressure", "thermodynamics", "energy", "wave", "இயற்பியல்", "விசை", "வேகம்"),
        analogy_hint="Connect laws to everyday experiences like bicycle brakes, bus inertia, ceiling fans, or raindrop refraction.",
    ),
    SubjectSpec(
        id="chemistry",
        label="Chemistry",
        keywords=("chemistry", "atom", "molecule", "element", "periodic table", "acid", "base", "salt", "ph ", "valency", "covalent", "ionic", "reaction", "oxidation", "reduction", "mole", "carbon", "organic", "வேதியியல்", "அணு", "அமிலம்"),
        analogy_hint="Relate reactions to familiar kitchen/home examples such as lemon juice, baking soda, rusting iron gates, or turmeric indicators.",
    ),
    SubjectSpec(
        id="biology",
        label="Biology",
        keywords=("biology", "cell", "photosynthesis", "dna", "rna", "mitosis", "meiosis", "respiration", "digestion", "heart", "blood", "plant", "chlorophyll", "neuron", "ecosystem", "genetics", "evolution", "உயிரியல்", "செல்", "ஒளிச்சேர்க்கை"),
        analogy_hint="Break processes into numbered stages with clear Tamil + English scientific terms side by side.",
    ),
    SubjectSpec(
        id="environmental_science",
        label="Environmental Science",
        keywords=("evs", "environment", "climate", "pollution", "recycling", "water cycle", "conservation", "deforestation", "renewable", "solar", "compost", "soil", "rainwater", "biodiversity", "சுற்றுச்சூழல்", "மழைநீர்"),
        analogy_hint="Connect conservation ideas to Tamil Nadu water bodies, monsoons, terrace gardening, and rainwater harvesting.",
    ),
    SubjectSpec(
        id="history",
        label="History",
        keywords=("history", "chola", "pandya", "chera", "pallava", "sangam", "indus valley", "mughal", "independence", "gandhi", "bharathiyar", "v.o.c", "world war", "revolution", "empire", "dynasty", "வரலாறு", "சோழர்", "சங்க காலம்"),
        analogy_hint="Present events on a clean chronological timeline explaining causes, key leaders, and lasting impact neutrally.",
    ),
    SubjectSpec(
        id="geography",
        label="Geography",
        keywords=("geography", "continent", "ocean", "monsoon", "river", "kaveri", "cauvery", "western ghats", "mountain", "latitude", "longitude", "equator", "volcano", "earthquake", "plateau", "soil type", "crop", "map", "புவியியல்", "காவிரி", "மழை"),
        analogy_hint="Anchor landforms, climate, and crops in South Indian and Indian map references students recognize.",
    ),
    SubjectSpec(
        id="social_science",
        label="Social Science",
        keywords=("civics", "democracy", "constitution", "parliament", "election", "fundamental rights", "economics", "gdp", "inflation", "tax", "panchayat", "municipality", "social science", "சமூக அறிவியல்", "அரசியலமைப்பு"),
        analogy_hint="Relate civics and economics concepts to local panchayat/municipal governance, family budgeting, and everyday civic duties.",
    ),
    SubjectSpec(
        id="programming",
        label="Programming Fundamentals",
        keywords=("python", "javascript", "java", "c++", "html", "css", "loop", "for loop", "while loop", "function", "variable", "array", "list", "dictionary", "recursion", "debug", "syntax", "coding", "program", "code", "நிரல்"),
        analogy_hint="Use minimal, safe, well-commented code snippets with sample input/output and line-by-line dry runs.",
    ),
    SubjectSpec(
        id="computer_science",
        label="Computer Science",
        keywords=("computer science", "algorithm", "flowchart", "binary", "cpu", "ram", "rom", "database", "sql", "network", "internet", "operating system", "data structure", "time complexity", "boolean", "logic gate", "கணினி"),
        analogy_hint="Compare hardware/algorithms to real-world workflows like library shelves (indexing) or school notice boards (broadcasting).",
    ),
    SubjectSpec(
        id="logical_reasoning",
        label="Logical Reasoning",
        keywords=("puzzle", "riddle", "pattern", "series", "number series", "coding decoding", "analogy", "syllogism", "blood relation", "odd one out", "reasoning", "aptitude", "iq", "logic", "தர்க்கம்", "புதிர்"),
        analogy_hint="Walk through elimination steps carefully so students discover the hidden rule instead of guessing.",
    ),
    SubjectSpec(
        id="life_skills",
        label="Life Skills",
        keywords=("time management", "study habit", "exam stress", "focus", "pomodoro", "teamwork", "communication skill", "confidence", "goal setting", "digital citizenship", "screen time", "financial literacy", "empathy", "leadership", "life skill"),
        analogy_hint="Offer practical, encouraging, age-appropriate routines students can try today with family or classmates.",
    ),
    SubjectSpec(
        id="general_knowledge",
        label="General Knowledge",
        keywords=("who invented", "capital of", "largest", "smallest", "planet", "solar system", "isro", "chandrayaan", "olympics", "nobel", "general knowledge", "quiz", "did you know", "gk", "பொது அறிவு"),
        analogy_hint="Share crisp, accurate, engaging facts while clearly distinguishing established knowledge from time-sensitive updates.",
    ),
)

SUBJECT_BY_ID: dict[str, SubjectSpec] = {s.id: s for s in SUBJECT_REGISTRY}


def detect_subject_area(query: str, history: list[ProviderMessage] | None = None) -> SubjectSpec:
    """Identify the best matching subject from query text, falling back to recent history context."""
    lower = query.lower()
    best: SubjectSpec | None = None
    best_hits = 0

    for spec in SUBJECT_REGISTRY:
        hits = sum(1 for kw in spec.keywords if kw in lower)
        if hits > best_hits:
            best_hits = hits
            best = spec

    if best is not None and best_hits > 0:
        return best

    if history:
        recent_text = " ".join(m.content.lower() for m in history[-4:] if m.role == "user")
        for spec in SUBJECT_REGISTRY:
            hits = sum(1 for kw in spec.keywords if kw in recent_text)
            if hits > best_hits:
                best_hits = hits
                best = spec
        if best is not None and best_hits > 0:
            return best

    return SUBJECT_BY_ID["general_knowledge"]

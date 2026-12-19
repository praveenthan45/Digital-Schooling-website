import { API_CONFIG } from '@/services/apiClient';
import { brandConfig } from '@/config/brand.config';
import {
  ACADEMIC_CALENDAR_IST,
  ADMISSION_STEPS,
  INDIAN_DOCUMENT_CHECKLIST,
} from '@/mockData/admissions';
import { FAQ_KNOWLEDGE_LIST, SCHOOL_RAG_CHUNKS } from '@/mockData/kalviAiKnowledge';
import { EDUCATOR_PILLARS, LEARNING_COACH_RESOURCES } from '@/mockData/parentsTeachers';
import { GRADE_BANDS, SAMPLE_IST_TIMETABLE } from '@/mockData/programs';
import { SOUTH_INDIA_SCHOOLS } from '@/mockData/schools';
import { STUDENT_CLUBS, STUDENT_EVENTS } from '@/mockData/studentLife';
import { SECTION_PAGES } from '@/mockData/sectionPages';
import { SOUTH_INDIA_REGIONS, TEACHER_PROFILES } from '@/mockData/homeSections';
import { LEARNING_SERVICES } from '@/mockData/learningServices';
import {
  formatFeeSummaryMarkdown,
  getLiveFeeSchedule,
  getPublishedAdminRagDocs,
} from '@/services/feeScheduleStore';
import { formatINR } from '@/utils/formatters';

const SCHOOL_EXPLICIT_KEYWORDS = [
  'kalvinet', 'fee', 'fees', 'inr', 'tuition', 'cost', 'price', 'enroll', 'admission',
  'admissions', 'apply', 'samacheer', 'kalvi', 'school', 'schools', 'district', 'chennai',
  'coimbatore', 'madurai', 'trichy', 'tiruchirappalli', 'salem', 'tirunelveli',
  'tamil nadu', 'kerala', 'karnataka', 'andhra', 'telangana', 'puducherry', 'bengaluru',
  'tc', 'emis', 'teacher', 'teachers', 'faculty', 'educator', 'timing', 'timings',
  'timetable', 'schedule', 'hours', 'ist', 'parent', 'guardian', 'stream', 'curriculum',
  'scholarship', 'sibling', 'installment', 'emi', 'age criteria', 'eligible', 'eligibility',
  'calendar', 'document', 'checklist', 'contact', 'email', 'support', 'hostel', 'bus',
  'transport', 'uniform', 'cbse', 'icse', 'hybrid', 'offline', 'online school', 'club',
  'clubs', 'ptm', 'attendance', 'recording', 'replay', 'pass rate', 'batch', 'ratio',
  'cohort', 'evlo', 'epdi', 'eppadi', 'join', 'kit', 'textbook', 'books',
  'சேர்க்கை', 'கட்டணம்', 'கல்விநெட்', 'ஆசிரியர்', 'நேரம்', 'வயது',
];

const LEARNING_EXPLICIT_KEYWORDS = [
  'solve', 'explain', 'quadratic', 'formula', 'equation', 'python', 'loop', 'code',
  'programming', 'newton', 'force', 'physics', 'chemistry', 'biology', 'photosynthesis',
  'pythagoras', 'algebra', 'geometry', 'fraction', 'calculate', 'quiz', 'flashcard',
  'summary', 'revision note', 'hint', 'gramm', 'tense', 'history', 'geography',
];

const BLOCKED_SAFETY_TERMS = [
  'aadhaar number', 'credit card', 'cvv', 'bank pin', 'otp', 'self-harm', 'weapon',
];

const UNKNOWN_SCHOOL_TOPICS = [
  'hostel', 'mess', 'dorm', 'dormitory', 'bus', 'transport', 'van route', 'cab',
  'uniform', 'cafeteria', 'canteen', 'swimming', 'antarctic', 'penguin', 'boarding',
  'playground', 'school bus', 'lunch menu', 'library card', 'sports ground',
];

const STOPWORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'am', 'be', 'been', 'being',
  'a', 'an', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with', 'from', 'as',
  'and', 'or', 'but', 'if', 'about', 'into', 'over', 'after', 'before',
  'what', 'which', 'who', 'whom', 'whose', 'when', 'where', 'why', 'how',
  'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must',
  'do', 'does', 'did', 'have', 'has', 'had', 'any', 'all', 'some', 'many', 'much',
  'this', 'that', 'these', 'those', 'it', 'its', 'you', 'your', 'we', 'our', 'they', 'my', 'me',
  'tell', 'give', 'show', 'explain', 'please', 'know', 'want', 'need', 'get', 'find', 'list',
  'kalvinet', 'kalvi', 'net', 'academy', 'school', 'digital', 'website', 'details', 'info', 'information',
]);

function detectLanguageTone(query) {
  if (/[\u0B80-\u0BFF]/.test(query)) return 'tamil';
  if (/\b(epdi|eppadi|evlo|enga|sollu|pannu|na|enaku|iruku|irukku|venum|tanglish|la|kattanam|yaaru|eppo|enna)\b/i.test(query)) {
    return 'tanglish';
  }
  return 'english';
}

function tokenizeContentWords(text) {
  return text
    .toLowerCase()
    .split(/[\s,?.!;:()\-_/'"`]+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

export function classifyQuestion(query, selectedMode = 'auto') {
  if (selectedMode === 'school') return 'school';
  if (selectedMode === 'learning') return 'learning';

  const normalized = query.toLowerCase();
  const schoolHits = SCHOOL_EXPLICIT_KEYWORDS.filter((kw) => normalized.includes(kw)).length;
  const learningHits = LEARNING_EXPLICIT_KEYWORDS.filter((kw) => normalized.includes(kw)).length;

  if (learningHits > 0 && schoolHits === 0) return 'learning';
  if (schoolHits > 0 && learningHits === 0) return 'school';
  if (schoolHits > learningHits) return 'school';
  if (learningHits > 0) return 'learning';
  return 'school';
}

function detectSpecificBandIds(query) {
  const lower = query.toLowerCase();
  const ids = [];
  const add = (id) => {
    if (!ids.includes(id)) ids.push(id);
  };

  if (/\b(lkg|ukg|kg|kindergarten|pre-?primary|foundation)\b/.test(lower)) add('foundation');
  if (
    /\b(primary|(?:class|grade|std|standard)\s*[1-5]|[1-5](?:st|nd|rd|th)?\s*(?:class|grade|std|standard)|[1-5](?:st|nd|rd|th))\b/.test(lower)
  ) {
    add('primary');
  }
  if (
    /\b(middle|(?:class|grade|std|standard)\s*[6-8]|[6-8](?:th)?\s*(?:class|grade|std|standard)|[6-8](?:th))\b/.test(lower)
  ) {
    add('middle');
  }
  if (
    /\b(sslc|high\s+school|(?:class|grade|std|standard)\s*(?:9|10)|(?:9|10)(?:th)?\s*(?:class|grade|std|standard)|(?:9|10)th|(?:ix|x)\s*(?:std|class|grade|standard))\b/.test(lower)
  ) {
    add('sslc');
  }
  if (
    /\b(hsc|higher\s+secondary|(?:class|grade|std|standard)\s*(?:11|12)|(?:11|12)(?:th)?\s*(?:class|grade|std|standard)|(?:11|12)th|(?:xi|xii)\s*(?:std|class|grade|standard)|\+1|\+2|plus\s*(?:one|two))\b/.test(lower)
  ) {
    add('hsc');
  }
  return ids;
}

function findMatchingCampus(query) {
  const lower = query.toLowerCase();
  const pinMatch = lower.match(/\b(\d{6})\b/);
  if (pinMatch) {
    const byPin = SOUTH_INDIA_SCHOOLS.find((s) => s.pinCodes.includes(pinMatch[1]));
    if (byPin) return byPin;
  }
  return SOUTH_INDIA_SCHOOLS.find((s) => {
    const d = s.district.toLowerCase();
    if (d === 'tiruchirappalli' && /\btrichy\b/.test(lower)) return true;
    return lower.includes(d);
  }) || null;
}

/**
 * Retrieves the highest-scoring approved RAG chunks using content-word matching
 * (excluding generic brand stopwords like "kalvinet", "academy", "school").
 */
export function retrieveSchoolChunks(query, topK = 2) {
  const contentTokens = tokenizeContentWords(query);
  if (contentTokens.length === 0) return [];

  const lower = query.toLowerCase();
  const liveFeeState = getLiveFeeSchedule();
  const liveFeeChunk = {
    id: 'rag-fees-live',
    title: 'Current Grade-Wise Annual INR Fee Structure (Live)',
    route: '/admissions/fees',
    routeLabel: 'View Fee Structure',
    keywords: ['fee', 'fees', 'inr', 'tuition', 'cost', 'price', 'kattanam', 'evlo', 'பணம்', 'கட்டணம்'],
    content: formatFeeSummaryMarkdown(liveFeeState.fees, liveFeeState.updatedAt),
  };

  const adminPublishedChunks = getPublishedAdminRagDocs().map((doc) => ({
    id: `admin-${doc.document_id}`,
    title: doc.title,
    route: doc.url || '/admissions',
    routeLabel: doc.section || 'Official Update',
    isAdminPublished: true,
    keywords: tokenizeContentWords(`${doc.title} ${doc.category} ${doc.section}`),
    content: doc.content_text || doc.title,
  }));

  const campusChunks = SOUTH_INDIA_SCHOOLS.map((s) => ({
    id: `campus-${s.id}`,
    title: s.name,
    route: '/schools',
    routeLabel: `${s.district} Campus`,
    keywords: [s.district.toLowerCase(), s.state.toLowerCase(), ...s.pinCodes],
    content: `**${s.name}** (${s.district}, ${s.state})\n- **Grades:** ${s.grades}\n- **Board:** ${s.boardName}\n- **Modes:** ${s.modes.join(', ')}\n- **IST Hours:** ${s.istWindow}\n- **Highlights:** ${s.highlights.join('; ')}`,
  }));

  const clubChunks = STUDENT_CLUBS.map((c) => ({
    id: `club-${c.id}`,
    title: c.name,
    route: '/student-life',
    routeLabel: 'Student Life',
    keywords: tokenizeContentWords(`${c.name} ${c.category} club activity`),
    content: `**${c.name}** (${c.grades} • ${c.scheduleIST}): ${c.description}`,
  }));

  const baseChunks = SCHOOL_RAG_CHUNKS.filter(
    (c) => c.id !== 'rag-fees' && c.id !== 'rag-overview' && c.id !== 'rag-enroll-apply'
  );
  const faqChunks = FAQ_KNOWLEDGE_LIST.filter(
    (c) => !c.title.toLowerCase().includes('annual fees in inr')
  );

  const pool = [
    liveFeeChunk,
    ...adminPublishedChunks,
    ...faqChunks,
    ...campusChunks,
    ...clubChunks,
    ...baseChunks,
  ];

  const scored = pool
    .map((chunk) => {
      let score = 0;
      const haystack = `${chunk.title} ${chunk.content}`.toLowerCase();
      chunk.keywords?.forEach((kw) => {
        if (!STOPWORDS.has(kw) && kw.length >= 3 && !['child', 'children', 'class', 'classes', 'student', 'students', 'parent', 'parents', 'online', 'live', 'school'].includes(kw) && lower.includes(kw)) {
          score += 3;
        }
      });
      contentTokens.forEach((tok) => {
        if (tok.length >= 3 && !['child', 'children', 'class', 'classes', 'student', 'students', 'parent', 'parents', 'online', 'live', 'school'].includes(tok) && haystack.includes(tok)) {
          score += 1.5;
        }
      });
      if (chunk.isAdminPublished && score > 0) score += 5;
      return { chunk, score };
    })
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, topK).map((entry) => entry.chunk);
}

const SECTION_ROUTE_MAP = {
  'about-mission': '/about/mission',
  'about-why-choose-us': '/about/why-choose-us',
  'about-student-safety': '/about/student-safety',
  'academics-subjects': '/academics/subjects',
  'academics-stem': '/academics/stem',
  'how-online-classroom': '/how-it-works/online-classroom',
  'how-personalized-learning': '/how-it-works/personalized-learning',
  'how-technology': '/how-it-works/technology',
  'how-learning-materials': '/how-it-works/learning-materials',
  'student-competitions': '/student-life/competitions',
  'student-events': '/student-life/events',
  'student-sports-wellness': '/student-life/sports-wellness',
  'student-career-guidance': '/student-life/career-guidance',
  'student-community': '/student-life/community',
  'admissions-eligibility': '/admissions/eligibility',
  'admissions-transfer': '/admissions/transfer-students',
  'resources-parents': '/how-it-works/parent-partner',
  'resources-students': '/student-life',
  'resources-study-materials': '/how-it-works/learning-materials',
  'resources-webinars': '/admissions/book-demo',
  'resources-help-center': '/faqs',
};

const SYNONYM_GROUPS = [
  ['different', 'difference', 'unique', 'better', 'compare', 'comparison', 'versus', 'vs', 'traditional', 'regular', 'offline', 'normal', 'advantage', 'advantages', 'benefit', 'benefits', 'why', 'choose', 'commute', 'standout', 'stand'],
  ['safe', 'safety', 'secure', 'security', 'privacy', 'dpdp', 'moderate', 'moderated', 'moderation', 'bully', 'bullying', 'protect', 'protection', 'eye', 'screen', 'wellbeing', 'wellness'],
  ['mission', 'vision', 'goal', 'purpose', 'values', 'belief', 'philosophy'],
  ['tutor', 'tutoring', 'personal', 'individual', '1on1', '1-on-1', 'one-on-one', 'coaching', 'extra', 'help', 'weak'],
  ['sen', 'dyslexia', 'adhd', 'inclusive', 'special', 'disability', 'iep', 'accommodations'],
  ['career', 'guidance', 'counselling', 'counseling', 'tnea', 'engineering', 'medical', 'clat', 'university', 'college', 'future'],
  ['competition', 'competitions', 'olympiad', 'quiz', 'debate', 'hackathon', 'contest', 'prize', 'award'],
  ['stem', 'robotics', 'coding', 'lab', 'labs', 'experiment', 'virtual', 'simulation', 'science'],
  ['personalized', 'adaptive', 'pace', 'diagnostic', 'slow', 'fast', 'custom'],
  ['material', 'materials', 'notes', 'pdf', 'worksheet', 'workbook', 'book', 'books', 'textbook'],
  ['bootcamp', 'centum', 'revision', 'past', 'previous', 'blueprint', 'paper'],
  ['community', 'friends', 'peer', 'peers', 'social', 'interact', 'interaction', 'lonely'],
  ['fitness', 'sports', 'yoga', 'health', 'physical', 'mental', 'stress'],
  ['webinar', 'demo', 'trial', 'walkthrough', 'tour', 'preview'],
];

function stemWord(word) {
  let w = word.toLowerCase();
  if (w.length <= 3) return w;
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('tion') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ment') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ness') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ence') && w.length > 6) return w.slice(0, -4);
  if (w.endsWith('ent') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
  return w;
}

function expandTokensWithSynonyms(tokens) {
  const expanded = new Set(tokens.map(stemWord));
  tokens.forEach((t) => expanded.add(t));
  for (const group of SYNONYM_GROUPS) {
    if (tokens.some((tok) => group.includes(tok) || group.includes(stemWord(tok)))) {
      group.forEach((w) => {
        expanded.add(w);
        expanded.add(stemWord(w));
      });
    }
  }
  return Array.from(expanded);
}

function stripPhoneOrAddress(text) {
  if (!text) return '';
  if (/\+91\s?\d|4012\s?8900|98400\s?12345|whatsapp support/i.test(text)) return '';
  return text;
}

function buildSiteKnowledgeIndex() {
  const docs = [];

  // 1. All approved SECTION_PAGES (auto-indexed, phone/address lines stripped)
  Object.entries(SECTION_PAGES).forEach(([key, page]) => {
    const route = SECTION_ROUTE_MAP[key];
    if (!route || !page) return;

    const highlights = (page.highlights || [])
      .filter((h) => stripPhoneOrAddress(h.desc) && stripPhoneOrAddress(h.title))
      .map((h) => `- **${h.title}:** ${h.desc}`);

    const paragraphs = (page.sections || [])
      .flatMap((s) => s.paragraphs || [])
      .filter((p) => stripPhoneOrAddress(p));

    const items = (page.sections || [])
      .flatMap((s) => s.items || [])
      .filter((it) => stripPhoneOrAddress(it.desc) && stripPhoneOrAddress(it.title))
      .map((it) => `- **${it.title}:** ${it.desc}`);

    const lead = paragraphs[0] || page.subtitle || '';
    const bullets = [...highlights, ...items].slice(0, 5);
    const body = [
      `### ${page.title}`,
      lead,
      bullets.length > 0 ? bullets.join('\n') : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    docs.push({
      id: `page-${key}`,
      title: page.title,
      eyebrow: page.eyebrow || '',
      route,
      routeLabel: page.breadcrumbs?.[page.breadcrumbs.length - 1]?.label || page.title,
      searchTitle: `${page.title} ${page.eyebrow || ''} ${key.replace(/-/g, ' ')}`.toLowerCase(),
      searchMeta: `${page.subtitle || ''} ${highlights.join(' ')}`.toLowerCase(),
      searchBody: `${paragraphs.join(' ')} ${items.join(' ')}`.toLowerCase(),
      content: body,
    });
  });

  // 2. Featured Educator Profiles
  TEACHER_PROFILES.forEach((t) => {
    docs.push({
      id: `teacher-${t.id}`,
      title: `${t.name} — ${t.role}`,
      eyebrow: 'Meet Our Teachers',
      route: '/about/teachers',
      routeLabel: 'Meet Our Teachers',
      searchTitle: `${t.name} ${t.role} teacher faculty educator`.toLowerCase(),
      searchMeta: `${t.qualification} ${t.district} ${t.grades}`.toLowerCase(),
      searchBody: t.bio.toLowerCase(),
      content: `### ${t.name}\n\n- **Role:** ${t.role}\n- **Qualification:** ${t.qualification}\n- **Grades:** ${t.grades} • **Hub:** ${t.district}\n- **Focus:** ${t.bio}`,
    });
  });

  // 3. Learning Services (1-on-1 Tutoring, Board Bootcamp, SEN, Career Guidance)
  LEARNING_SERVICES.forEach((svc) => {
    docs.push({
      id: `svc-${svc.id}`,
      title: svc.title,
      eyebrow: svc.tag || 'Learning Services',
      route: '/services',
      routeLabel: 'Learning Services',
      searchTitle: `${svc.title} ${svc.tag || ''}`.toLowerCase(),
      searchMeta: `${svc.description}`.toLowerCase(),
      searchBody: `${svc.features.join(' ')}`.toLowerCase(),
      content: `### ${svc.title}\n\n${svc.description}\n\n${svc.features.map((f) => `- ${f}`).join('\n')}\n\n- **Fee:** ${formatINR(svc.priceINR)} ${svc.billingUnit}`,
    });
  });

  // 4. South India Regions
  SOUTH_INDIA_REGIONS.forEach((r) => {
    docs.push({
      id: `region-${r.id}`,
      title: r.name,
      eyebrow: 'South India Coverage',
      route: '/schools',
      routeLabel: 'Find School',
      searchTitle: `${r.name} ${r.hubs}`.toLowerCase(),
      searchMeta: `${r.coverage}`.toLowerCase(),
      searchBody: `${r.curriculumNote} ${r.istNote}`.toLowerCase(),
      content: `### ${r.name}\n\n- **Hubs:** ${r.hubs}\n- **Coverage:** ${r.coverage}\n- **Curriculum:** ${r.curriculumNote}\n- **IST Timings:** ${r.istNote}`,
    });
  });

  return docs;
}

const SITE_WIDE_KNOWLEDGE_INDEX = buildSiteKnowledgeIndex();

function searchFullWebsite(query, topK = 2) {
  const rawTokens = tokenizeContentWords(query);
  if (rawTokens.length === 0) return [];
  const lower = query.toLowerCase();
  const expandedStems = expandTokensWithSynonyms(rawTokens);
  const directStems = new Set(rawTokens.map(stemWord));

  const scored = SITE_WIDE_KNOWLEDGE_INDEX.map((doc) => {
    let score = 0;
    const titleStems = new Set(tokenizeContentWords(doc.searchTitle).map(stemWord));
    const metaStems = new Set(tokenizeContentWords(doc.searchMeta).map(stemWord));
    const bodyStems = new Set(tokenizeContentWords(doc.searchBody).map(stemWord));

    // Exact phrase match bonus
    if (rawTokens.length >= 2) {
      for (let i = 0; i < rawTokens.length - 1; i++) {
        const pair = `${rawTokens[i]} ${rawTokens[i + 1]}`;
        if (doc.searchTitle.includes(pair)) score += 6;
        else if (doc.searchMeta.includes(pair)) score += 3;
        else if (doc.searchBody.includes(pair)) score += 2;
      }
    }

    // Direct query word matches (weighted heavily)
    directStems.forEach((st) => {
      if (st.length < 2) return;
      if (titleStems.has(st)) score += 4.5;
      else if (metaStems.has(st)) score += 2.5;
      else if (bodyStems.has(st)) score += 1.5;
    });

    // Synonym-expanded matches (gentle boost so natural paraphrases find the exact page!)
    expandedStems.forEach((st) => {
      if (directStems.has(st) || st.length < 3) return;
      if (titleStems.has(st)) score += 2;
      else if (metaStems.has(st)) score += 1.2;
      else if (bodyStems.has(st)) score += 0.6;
    });

    // Explicit boost when user asks how KalviNet differs from traditional schools
    if (
      doc.id === 'page-about-why-choose-us'
      && /\b(different|difference|traditional|regular|better|compare|vs|why choose|unique|advantage|benefits?)\b/.test(lower)
    ) {
      score += 8;
    }

    return { doc, score };
  })
    .filter((entry) => entry.score >= 1.5)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, topK).map((entry) => entry.doc);
}

/**
 * Generates a direct, non-repetitive, grounded School Assistant answer tailored
 * to the EXACT intent of the user's question (never dumping canned overview/enrollment text).
 */
function buildGroundedSchoolAnswer(query) {
  const lower = query.toLowerCase().trim();
  const lang = detectLanguageTone(query);
  const tag = '';
  const liveFeeState = getLiveFeeSchedule();
  const liveFees = liveFeeState.fees;
  const bandIds = detectSpecificBandIds(query);
  const bandId = bandIds[0] || null;

  // 1b. Difference between Apply Now and Enroll Now
  if (/\b(apply now|enroll now)\b/.test(lower) && /\b(difference|vs|versus|compare|between|same)\b/.test(lower)) {
    return {
      text: `${tag}### Difference Between **Enroll Now** and **Apply Now**\n\n- **Enroll Now (\`/enroll\`):** For **Parents / Legal Guardians** creating their family account first. Completing it generates your persistent **Enrolled Parent ID** (\`KN-PAR-XXXX\`) so you can return anytime.\n- **Apply Now (\`/schools\` & \`/admissions\`):** Once enrolled and signed in, you browse partner campuses by **State, District, PIN code, Grade, and Fee Structure**, then click **Apply Now** to submit your child's school admission application.`,
      citations: [
        { id: 'cite-enroll', title: 'Parent Enrollment', route: '/enroll', routeLabel: 'Enroll Now' },
        { id: 'cite-schools', title: 'Find School & Apply', route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 1c. Mid-year enrollment
  if (/\b(middle of|mid[- ]?year|mid[- ]?term|already started|join late|between terms)\b/.test(lower)) {
    return {
      text: `${tag}### Mid-Year Enrollment\n\n**Yes — you can request mid-year admission**, subject to seat availability in your chosen campus and grade.\n\n- **How catch-up works:** Newly joined students get access to **HD recorded lessons** from earlier Term I/II chapters, a **diagnostic gap check**, and evening doubt-clearing support.\n- **Transfer process:** Our admissions desk handles **Transfer Certificate (TC)** and **Tamil Nadu EMIS** continuity directly with the previous school.\n- Check current seats per campus in **Find School** (\`/schools\`) or start on **Admissions** (\`/admissions\`).`,
      citations: [
        { id: 'cite-midyear', title: 'Admissions & Transfer', route: '/admissions/transfer-students', routeLabel: 'Transfer Students' },
        { id: 'cite-schools', title: 'Check Campus Seats', route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 1d. Book a free demo class
  if (/\b(book.*demo|free demo|demo class|trial class|sample live class|walkthrough)\b/.test(lower)) {
    return {
      text: `${tag}### How to Book a Free Demo Class\n\n1. Open **Book a Demo** (\`/admissions/book-demo\`).\n2. Choose your child's **grade (LKG–Class 12)** and preferred **IST time slot**.\n3. Join a live **Tamil & English walkthrough** and preview how our interactive online classroom, whiteboard, and polls work before enrolling.`,
      citations: [
        { id: 'cite-demo', title: 'Book a Free Demo', route: '/admissions/book-demo', routeLabel: 'Book a Demo' },
      ],
    };
  }

  // 1e. Rural & semi-urban student suitability
  if (/\b(rural|village|villages|semi[- ]?urban|tier[- ]?[23]|small town|remote area|countryside)\b/.test(lower)) {
    return {
      text: `${tag}### Is KalviNet Academy Suitable for Rural Students?\n\n**Yes — it is built specifically to remove location barriers across Tamil Nadu and South India.**\n\n- **Low-Bandwidth Ready:** Runs smoothly even on a **4G mobile hotspot (5 Mbps)**, with **HD recorded replays** for flexible viewing.\n- **Same Expert Faculty:** Students in tier-2/3 towns and villages learn from the same **TN TET & B.Ed.** teachers as Chennai.\n- **Tamil-First Clarity:** Concepts are explained naturally in Tamil so students understand deeply without rote memorization.\n- **Scholarships:** Up to **50% merit-cum-means scholarships** are available for deserving rural and semi-urban students.`,
      citations: [
        { id: 'cite-mission', title: 'Our Mission', route: '/about/mission', routeLabel: 'Our Mission' },
        { id: 'cite-faqs', title: 'Scholarships & Tech FAQ', route: '/faqs', routeLabel: 'Fees & Tech FAQs' },
      ],
    };
  }

  // 1f. Which grades are available
  if (/\b(which grades|what grades|grades are available|grades available|classes offered|grade range|what classes|which classes)\b/.test(lower)) {
    const rows = GRADE_BANDS.map((b) => `- **${b.title} (${b.grades}):** Ages ${b.ageRange} — *${b.board}*`).join('\n');
    return {
      text: `${tag}### Grades Available at KalviNet Academy (LKG – Class 12)\n\n${rows}`,
      citations: [
        { id: 'cite-programs', title: 'Academic Programs (LKG–12)', route: '/programs', routeLabel: 'Explore Programs' },
      ],
    };
  }

  // 1g. How does KalviNet Academy work?
  if (/\b(how does (?:kalvinet(?:\s+academy)?|this school|the school|it) work|how it works|how do classes work|how does online schooling work)\b/.test(lower)) {
    return {
      text: `${tag}### How KalviNet Academy Works\n\n1. **Parent Enrolls & Picks a School:** Create a parent account on **Enroll Now** (\`/enroll\`), select a campus in **Find School** (\`/schools\`), and apply.\n2. **Live Morning IST Classes:** Students join small interactive cohorts (**1:12** Foundation; **1:20–1:25** Classes 1–12) taught in **Tamil + bilingual English terms**.\n3. **Guided Practice & Doubts:** Digital worksheets, virtual STEM labs, afternoon guided practice, and evening doubt clinics reinforce every unit.\n4. **HD Replays & Parent Tracking:** Every class is recorded in HD for revision, and parents monitor attendance, homework, and progress via the portal + monthly **PTM**.`,
      citations: [
        { id: 'cite-how', title: 'How It Works', route: '/how-it-works', routeLabel: 'How It Works' },
        { id: 'cite-class', title: 'Online Classroom', route: '/how-it-works/online-classroom', routeLabel: 'Online Classroom' },
      ],
    };
  }

  // 1h. Mission & values (checked before generic "What is KalviNet" prefix!)
  if (/\b(mission|vision|core values|purpose)\b/.test(lower)) {
    const missionDoc = SITE_WIDE_KNOWLEDGE_INDEX.find((d) => d.id === 'page-about-mission');
    if (missionDoc) {
      return {
        text: `${tag}${missionDoc.content}`,
        citations: [{ id: missionDoc.id, title: missionDoc.title, route: missionDoc.route, routeLabel: missionDoc.routeLabel }],
      };
    }
  }

  // 1i. Are textbooks included in school fees? (checked before general fee dump!)
  if (/\b(textbook|textbooks|books?)\b/.test(lower) && /\b(included|include|part of|extra|separate|fee|fees)\b/.test(lower)) {
    const kitMin = Math.min(...liveFees.map((f) => f.kitFee));
    const kitMax = Math.max(...liveFees.map((f) => f.kitFee));
    return {
      text: `${tag}### Are Textbooks Included in the School Fees?\n\n**Books & Learning Kits are listed as a separate transparent fee** alongside annual tuition — so families know exact costs upfront:\n\n${liveFees.map((f) => `- **${f.label}:** Kit Fee ${formatINR(f.kitFee)}`).join('\n')}\n\n- Range: **${formatINR(kitMin)}** (LKG–UKG activity & craft box) to **${formatINR(kitMax)}** (Classes 11–12).\n- **Delivery:** Physical textbooks/kits ship within **3–5 days** after admission confirmation, plus digital workbooks inside the LMS.`,
      citations: [
        { id: 'cite-materials', title: 'Learning Materials & Kits', route: '/how-it-works/learning-materials', routeLabel: 'Learning Materials' },
        { id: 'rag-fees-live', title: 'Live Annual Fee Schedule', route: '/admissions/fees', routeLabel: 'View Fee Structure' },
      ],
    };
  }

  // 1j. Transfer from a traditional school / TC & EMIS (checked BEFORE "traditional" why-choose-us!)
  if (/\b(transfer from|transfer student|transfer certificate|change school|move from|\btc\b|\bemis\b|previous school)\b/.test(lower)) {
    return {
      text: `${tag}### Transferring from a Traditional School (TC & EMIS)\n\n**Yes — students from Classes 2 to 12 can transfer smoothly from any recognized school.**\n\n- Our admissions desk coordinates directly with your previous school for **Transfer Certificate (TC)** verification.\n- **Tamil Nadu EMIS** student profile continuity is updated seamlessly.\n- **Required:** Original TC, previous year marks card / progress report, Birth Certificate, and Aadhaar (for EMIS).`,
      citations: [
        { id: 'cite-tc', title: 'Transfer Students (TC & EMIS)', route: '/admissions/transfer-students', routeLabel: 'Transfer Students' },
        { id: 'cite-docs', title: 'Admission Checklist', route: '/admissions/checklist', routeLabel: 'Admission Checklist' },
      ],
    };
  }

  // 1k. Live OR Recorded (both!)
  if (/\b(live or recorded|recorded or live|live classes or recorded|both live|only live|only recorded)\b/.test(lower)) {
    return {
      text: `${tag}### Are Classes Live or Recorded?\n\n**Both!** KalviNet Academy combines **daily live interactive IST classes** with **automatic HD recordings** stored in the student LMS.\n\n- Attend live every morning for teacher interaction, polls, and notebook checks.\n- Replay any recorded lesson anytime if you miss a session or want to revise before exams.`,
      citations: [
        { id: 'cite-lms', title: 'Online Classroom & Replays', route: '/how-it-works/online-classroom', routeLabel: 'Online Classroom' },
      ],
    };
  }

  // 1l. Student interaction during live classes
  if (/\b(interact|interaction|ask questions? during|participate|raise hand|two[- ]way)\b/.test(lower)) {
    return {
      text: `${tag}### Can Students Interact With Teachers During Live Classes?\n\n**Yes — every live class is two-way and interactive.**\n\n- Small cohorts (**1:12** Foundation; **1:20–1:25** Classes 1–12) ensure teachers know each student by name.\n- Students participate through **live Q&A, interactive whiteboards, chat, and concept polls**, while co-teachers monitor comprehension and clear questions in real time.`,
      citations: [
        { id: 'cite-class', title: 'Interactive Online Classroom', route: '/how-it-works/online-classroom', routeLabel: 'Online Classroom' },
      ],
    };
  }

  // 1m. Doubt clarification
  if (/\b(doubt|doubts|clarify|stuck|help after class|extra support)\b/.test(lower)) {
    return {
      text: `${tag}### How Students Clarify Their Doubts\n\n- **During Live Class:** Ask immediately via teacher Q&A and co-teacher monitored chat.\n- **Guided Afternoon Practice:** **01:30 PM – 02:30 PM IST** dedicated Samacheer Kalvi practice & teacher doubt room.\n- **Evening Doubt Clinics (SSLC & Senior Grades):** **05:00 PM – 06:30 PM IST** focused doubt-clearing rooms for exam prep.`,
      citations: [
        { id: 'cite-sched', title: 'Daily Live Schedule (IST)', route: '/how-it-works/daily-schedule', routeLabel: 'Daily Schedule' },
      ],
    };
  }

  // 1n. Classroom student count (checked BEFORE general platform metrics!)
  if (/\b(each classroom|per class|in a class|in each class|class size|batch size|cohort size|student.?teacher ratio|how many kids|ratio)\b/.test(lower)) {
    return {
      text: `${tag}### Classroom Size & Student–Teacher Ratio\n\n- **Foundation Stage (LKG & UKG):** Warm **1:12** live circles with Tamil-speaking early educators.\n- **Primary to Higher Secondary (Classes 1–12):** Small interactive cohorts of **1:20–1:25** with a dedicated co-teacher monitoring chat, polls, and individual doubts.`,
      citations: [
        { id: 'cite-teachers', title: 'Educator & Cohort Model', route: '/parents-teachers', routeLabel: 'Teachers & Parents' },
      ],
    };
  }

  // 1o. Student dashboard / portal
  if (/\b(student dashboard|student portal|lms dashboard|learning portal|what is in the portal|is there a dashboard)\b/.test(lower)) {
    return {
      text: `${tag}### Student Dashboard & LMS Portal\n\n**Yes!** Every enrolled student gets access to a calm, structured **Student Learning Portal (LMS)** featuring:\n\n- **Live Classrooms:** One-click entry to scheduled IST live sessions.\n- **Recorded Lesson Library:** Resume HD replays anytime.\n- **Homework & Assignments:** Pending tasks, due dates, and digital submissions.\n- **Assessments & Progress:** Quiz results, chapter mastery tracking, and attendance alerts.`,
      citations: [
        { id: 'cite-lms', title: 'Online Classroom & LMS', route: '/how-it-works/online-classroom', routeLabel: 'Online Classroom' },
        { id: 'cite-portal', title: 'Student LMS Portal', route: '/lms', routeLabel: 'Open Student LMS' },
      ],
    };
  }

  // 1p. Homework & assignments
  if (/\b(homework|assignment|assignments|worksheet|worksheets|submit work)\b/.test(lower)) {
    return {
      text: `${tag}### Homework, Worksheets & Assignments\n\n**Yes — students receive structured homework and term-wise Samacheer Kalvi assignments.**\n\n- Track pending worksheets, essay tasks, and due dates inside the **Student LMS Dashboard**.\n- Submit completed work digitally and receive **teacher evaluation & feedback**.\n- Parents can view real-time **homework completion** and attendance anytime from the Parent Portal.`,
      citations: [
        { id: 'cite-parents', title: 'Parent & Student Tracking', route: '/parents-teachers', routeLabel: 'Parents & Teachers' },
      ],
    };
  }

  // 1q. Are all subjects taught in Tamil? / Is English taught as a separate subject?
  if (/\b(all subjects.*tamil|only in tamil|english.*separate subject|separate english|taught in tamil|english taught)\b/.test(lower)) {
    const asksEnglish = /\b(english.*separate|separate english|learn english|english taught)\b/.test(lower);
    const body = asksEnglish
      ? `### Is English Taught as a Separate Subject?\n\n**Yes!** English is taught as a dedicated **core subject** (phonics, reading fluency, grammar, and writing) across **LKG–Class 12**, alongside bilingual English terminology in Mathematics, Science, and Computer Science.`
      : `### Are All Subjects Taught in Tamil?\n\n**Tamil is the primary teaching language** for conceptual explanations across Mathematics, Science, Social Science, and Computer Science so students understand deeply without rote memorization. **English** is taught as a separate core language subject, and key scientific/exam terms are taught **bilingually** (Tamil + English).`;
    return {
      text: `${tag}${body}`,
      citations: [
        { id: 'cite-lang', title: 'Tamil-First Pedagogy & Subjects', route: '/academics/subjects', routeLabel: 'Subjects & Language' },
      ],
    };
  }

  // 1r. Devices required / attending using a mobile phone
  if (/\b(mobile phone|smartphone|use.*phone|attend.*phone|what devices|devices? required|devices? needed|need a laptop|only mobile)\b/.test(lower)) {
    return {
      text: `${tag}### Devices & Mobile Phone Support\n\n**Yes — students can attend live classes using a smartphone, tablet, or laptop.**\n\n- **Connectivity:** Works smoothly on standard **4G mobile data (5 Mbps)** or home broadband.\n- **Recommended:** Any Android/iOS smartphone or tablet works cleanly for daily live classes, HD replays, and homework uploads; a laptop/tablet screen is extra helpful for **Classes 9–12 coding & board prep**.`,
      citations: [
        { id: 'cite-tech', title: 'Technology Requirements', route: '/how-it-works/technology', routeLabel: 'Tech Setup' },
      ],
    };
  }

  // 1s. Specific grade eligibility (e.g., "What are the eligibility criteria for Class 6?")
  if (/\b(eligibility|eligible|criteria)\b/.test(lower) && bandId) {
    const stage = GRADE_BANDS.find((b) => b.id === bandId);
    if (stage) {
      const ruleText =
        stage.id === 'foundation'
          ? '- **Age Norms (as of July 31):** Completed **3.5 years** for LKG and **4.5 years** for UKG.\n- **Entrance Exam:** None — joyful readiness welcome only.'
          : stage.id === 'primary'
            ? '- **Class 1 Age Norm (as of July 31):** Completed **5.5+ years**.\n- **Classes 2–5:** Transfer Certificate (TC) & previous year progress report from a recognized school.\n- **Entrance Exam:** None — friendly 20-minute interaction only.'
            : stage.id === 'middle'
              ? '- **Typical Age Range:** **11 – 13 years** (completed previous grade from a recognized school).\n- **Required:** Original **Transfer Certificate (TC)**, previous year marks card, Birth Certificate & **EMIS transfer** support.\n- **Entrance Exam:** **No stressful entrance exam** for LKG–Class 8 — only a friendly 20-minute Tamil & English Academic Readiness Interaction.'
              : stage.id === 'sslc'
                ? '- **Typical Age Range:** **14 – 15 years** (completed Class 8/9 from a recognized school).\n- **Required:** Original **Transfer Certificate (TC)**, previous year marks card & **Tamil Nadu EMIS** profile transfer.\n- **Readiness Check:** Friendly academic counselling interaction to place the student in the right SSLC batch.'
                : '- **Typical Age Range:** **16 – 17 years** (passed **Class 10 SSLC** or equivalent board exam).\n- **Required:** **Class 10 SSLC Marksheet**, original **Transfer Certificate (TC)**, and preferred HSC Group (Bio-Maths, CS, Commerce, or Humanities).';
      return {
        text: `${tag}### Eligibility Criteria — ${stage.title} (${stage.grades})\n\n${ruleText}`,
        citations: [
          { id: 'cite-elig', title: 'Admissions Eligibility', route: '/admissions/eligibility', routeLabel: 'Eligibility' },
          { id: 'cite-docs', title: 'Admission Checklist', route: '/admissions/checklist', routeLabel: 'Admission Checklist' },
        ],
      };
    }
  }

  // 1t. Computer Science for Class 11 / HSC Streams
  if (/\b(computer science)\b/.test(lower) && /\b(11|12|hsc|class 11|class 12|group|stream)\b/.test(lower)) {
    const hsc = GRADE_BANDS.find((b) => b.id === 'hsc');
    const csGroup = hsc?.streams?.find((s) => s.name.toLowerCase().includes('computer science'));
    return {
      text: `${tag}### Computer Science in Class 11 & 12 (HSC)\n\n**Yes!** KalviNet Academy offers **${csGroup?.name || 'Group II: Computer Science'}** for Higher Secondary (HSC Classes 11–12).\n\n- **Subjects:** ${csGroup?.subjects || 'Tamil, English, Physics, Chemistry, Mathematics, Computer Science'}\n- **IST Hours:** ${hsc?.istHours || '08:30 AM – 04:00 PM IST'}\n- **Includes:** Live lab demos, coding workshops, board mock papers, and integrated competitive exam mentoring.`,
      citations: [
        { id: 'cite-hsc', title: 'Higher Secondary (HSC)', route: '/academics/higher-secondary', routeLabel: 'HSC Streams' },
      ],
    };
  }

  // 1u. How are examinations conducted?
  if (/\b(how are|conducted|evaluate|evaluation)\b/.test(lower) && /\b(exam|exams|examination|examinations|test|tests)\b/.test(lower)) {
    return {
      text: `${tag}### How Examinations Are Conducted\n\n- **LKG – Class 5:** Continuous formative quizzes, oral reading checks, creative projects, and Term I–III assessments.\n- **Classes 6 – 8:** Unit mastery checks, **Quarterly & Half-Yearly Samacheer-pattern papers**, and practical project evaluations.\n- **Classes 9 – 10 (SSLC):** Complete syllabus mastery by December, **5 full-syllabus Public Exam mock cycles** graded line-by-line, and virtual practicals.\n- **Classes 11 – 12 (HSC):** Weekly topic tests, practical viva preparation, Half-Yearly evaluations, and full HSC Board mock series.`,
      citations: [
        { id: 'cite-exams', title: 'Assessment & Exam Blueprint', route: '/curriculum', routeLabel: 'Explore Curriculum' },
      ],
    };
  }

  // 1v. Featured teachers / who teaches
  if (/\b(who teaches|meet.*teachers|list.*teachers|teacher names|teachers? at kalvinet)\b/.test(lower)) {
    const list = TEACHER_PROFILES.map(
      (t) => `- **${t.name}** — *${t.role}* (${t.qualification}, ${t.grades}, ${t.district})`
    ).join('\n');
    const pillars = EDUCATOR_PILLARS.map((p) => `- **${p.title}:** ${p.detail}`).join('\n');
    return {
      text: `${tag}### Who Teaches at KalviNet Academy?\n\n${list}\n\n**Teaching Standards:**\n${pillars}`,
      citations: [
        { id: 'cite-teachers', title: 'Meet Our Teachers', route: '/about/teachers', routeLabel: 'Meet Our Teachers' },
      ],
    };
  }

  // 1w. What makes KalviNet Academy different from traditional schools?
  if (/\b(different from traditional|why choose|difference.*traditional|compare.*traditional|better than traditional)\b/.test(lower)) {
    const whyDoc = SITE_WIDE_KNOWLEDGE_INDEX.find((d) => d.id === 'page-about-why-choose-us');
    if (whyDoc) {
      return {
        text: `${tag}${whyDoc.content}`,
        citations: [{ id: whyDoc.id, title: whyDoc.title, route: whyDoc.route, routeLabel: whyDoc.routeLabel }],
      };
    }
  }

  // 1. Honest clarification for unoffered offline facilities (word-boundary match so "syllabus" never matches "bus"!)
  if (
    UNKNOWN_SCHOOL_TOPICS.some((t) => {
      const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`).test(lower);
    })
  ) {
    return {
      text: `${tag}I could not find verified information about that in the KalviNet Academy knowledge base. KalviNet Academy is a **live online digital school**, so offline facilities such as hostels, mess, buses, or uniforms are not offered.\n\nPlease confirm any special request via [Admissions](/admissions) or [Contact Us](/about/contact).`,
      citations: [
        { id: 'cite-admissions', title: 'Admissions & Support', route: '/admissions', routeLabel: 'Admissions' },
        { id: 'cite-contact', title: 'Contact & Support', route: '/about/contact', routeLabel: 'Contact Us' },
      ],
    };
  }

  const contentTokens = tokenizeContentWords(query);
  // Core topic checks run before generic admin circular matching so published policy docs
  // (e.g. "Child Safety & Digital Etiquette") never hijack questions about recordings, timings, etc.

  // 3. Direct yes/no & delivery-mode questions: "Is it fully online / hybrid / offline / recorded?"
  if (
    /\b(fully online|100%\s*online|online only|completely online|virtual school|home\s*school|from home|hybrid|physical campus|offline campus|in[- ]person|weekend lab|self[- ]paced)\b/.test(lower)
  ) {
    return {
      text: `${tag}**Yes — KalviNet Academy is primarily a live online digital school**, so students attend daily interactive classes right from home across **LKG to Class 12**.\n\nDepending on the campus you select in **Find School**, available learning modes are:\n- **Full-Time Live Online** — available across all Tamil Nadu cohorts (runs on 4G / 5 Mbps with HD recordings for revision).\n- **Hybrid Weekend Lab** — optional weekend practical & exam support at select hubs (**Chennai, Coimbatore, Tiruchirappalli, and Puducherry**).\n- **Self-Paced + Mentor** — available at select hubs like **Madurai and Salem**.`,
      citations: [
        { id: 'cite-how', title: 'How Online Schooling Works', route: '/how-it-works', routeLabel: 'How It Works' },
        { id: 'cite-schools', title: 'Find School Modes', route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 4. Eligibility / "Who can join KalviNet Academy?" (checked BEFORE enrollment steps!)
  if (
    /\b(who can join|who is eligible|who can apply|who can enroll|can anyone join|can my child join|other state|outside tamil nadu|nri|abroad|diaspora|for whom|yaaru join|yaar join)\b/.test(lower)
  ) {
    return {
      text: `${tag}**Who Can Join KalviNet Academy?**\n\n- **Grade Coverage:** Students from **LKG, UKG, and Classes 1 to 12**.\n- **Foundation & Class 1 Age Norms (as of July 31):** LKG (**3.5+ years**), UKG (**4.5+ years**), and Class 1 (**5.5+ years**).\n- **Classes 2–12 Transfer Students:** Any student moving from a recognized school with a **Transfer Certificate (TC)** and previous year marks card (EMIS transfer supported).\n- **Locations:** Active live cohorts across **all 38 districts of Tamil Nadu**, plus **Puducherry** and a diaspora hub in **Bengaluru** (with Kerala, Karnataka, Andhra Pradesh & Telangana expansion planned).`,
      citations: [
        { id: 'cite-faqs', title: 'Eligibility & Age Criteria', route: '/faqs', routeLabel: 'Eligibility FAQs' },
        { id: 'cite-schools', title: 'Service Regions', route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 5. Missed classes / recorded replays / absent
  if (/\b(record|recorded|recording|recordings|replay|replays|miss(?:ed|es|ing)?\s+(?:a\s+)?class(?:es)?|absent|catch up|watch later)\b/.test(lower)) {
    return {
      text: `${tag}**Missed Classes & HD Recordings**\n\nEvery live IST class is automatically recorded in **HD** and uploaded to the student LMS portal. If a student misses a session or wants to revise before exams, they can replay the full lesson anytime from a laptop, tablet, or smartphone.`,
      citations: [
        { id: 'cite-lms', title: 'Online Classroom & Replays', route: '/how-it-works/online-classroom', routeLabel: 'Online Classroom' },
      ],
    };
  }

  // 6. Specific board / CBSE / ICSE / recognized / affiliation questions
  if (/\b(cbse|icse|ib board|cambridge|recognized|affiliated|affiliation|scert|state board|other board)\b/.test(lower)) {
    return {
      text: `${tag}**Board & Curriculum Alignment**\n\n- **Active Today:** 100% aligned with the **Tamil Nadu State Board (SCERT Samacheer Kalvi)** — Term I–III structure and **SSLC (Class 10) / HSC (Class 12)** Public Examination blueprints.\n- **CBSE & Other Boards:** Our platform uses an extensible Indian curriculum framework, and **CBSE / additional Indian boards** are on the future roadmap (not active yet).`,
      citations: [
        { id: 'cite-board', title: 'Curriculum & Board FAQ', route: '/faqs', routeLabel: 'Curriculum FAQs' },
      ],
    };
  }

  // 7. Teaching language / Tamil medium vs English medium
  if (/\b(tamil medium|english medium|primary language|teaching language|medium of instruction|learn english|bilingual|both tamil and english|interface language)\b/.test(lower)) {
    return {
      text: `${tag}**Teaching Language (Tamil + English)**\n\n- **Primary Teaching Language:** **Tamil** — teachers explain concepts naturally in Tamil so students understand the "why" instead of rote memorizing.\n- **English Learning:** English is taught as a core language alongside **bilingual STEM terms** so students excel in both Tamil and English exams.\n- **Platform Interface:** **English** for clear navigation and digital readiness.`,
      citations: [
        { id: 'cite-lang', title: 'Tamil-First Pedagogy', route: '/about', routeLabel: 'About Our Teaching' },
      ],
    };
  }

  // 8. Platform metrics / "How many students / teachers / districts / pass rate?"
  if (/\b(how many students|student count|how many teachers|teacher count|pass rate|board result|results|how many districts|total districts|stats|metrics)\b/.test(lower)) {
    return {
      text: `${tag}**KalviNet Academy at a Glance**\n\n- **Students Enrolled:** ${brandConfig.metrics.studentsEnrolled}\n- **Tamil Nadu Districts Covered:** ${brandConfig.metrics.tamilNaduDistricts}\n- **Certified Educators:** ${brandConfig.metrics.certifiedEducators}\n- **Board Pass Rate:** ${brandConfig.metrics.boardPassRate}`,
      citations: [
        { id: 'cite-about', title: 'About KalviNet Academy', route: '/about', routeLabel: 'About Us' },
      ],
    };
  }

  // 9. Class size / cohort ratio / student-teacher ratio
  if (/\b(class size|batch size|cohort size|student.?teacher ratio|how many kids per class|small class|ratio)\b/.test(lower)) {
    return {
      text: `${tag}**Class Size & Cohort Ratio**\n\n- **Foundation Stage (LKG & UKG):** Warm **1:12** live circles with Tamil-speaking early educators.\n- **Primary to Higher Secondary (Classes 1–12):** Small interactive cohorts of **1:20–1:25** with a dedicated co-teacher monitoring chat, polls, and individual doubts.`,
      citations: [
        { id: 'cite-teachers', title: 'Educator & Cohort Model', route: '/parents-teachers', routeLabel: 'Teachers & Parents' },
      ],
    };
  }

  // 10. Composable specific answers for Fees + Class Timings + Subjects/Streams
  // Handles single OR multi-part questions (e.g., "10 grade school fees and timing", "6th and 10 std fees")
  const asksFees = /\b(fee|fees|tuition|cost|price|inr|kattanam|evlo|kit fee|term fee|annual fee)\b|கட்டணம்|பணம்/.test(lower);
  const asksTimings = /\b(timing|timings|time|schedule|hours|ist|morning|doubt clinic|doubt room)\b|நேரம்/.test(lower)
    && !/\b(timetable|time table|daily routine|period|lunch break|screen break|day in the life|sample schedule)\b/.test(lower);
  const asksSubjects = /\b(subject|subjects|syllabus|curriculum|samacheer)\b|பாடம்|பாடத்திட்டம்|சமச்சீர்/.test(lower);
  const asksStreams = /\b(stream|streams|group|groups|bio.?maths|computer science group|commerce|accountancy|humanities|arts group)\b/.test(lower);

  if (asksFees || (asksTimings && bandIds.length > 0) || (asksFees && asksTimings)) {
    const sections = [];
    const citations = [];
    const stamp = liveFeeState.updatedAt
      ? `\n\n*Last updated by Admin: ${liveFeeState.updatedAt.slice(0, 19).replace('T', ' ')} UTC*`
      : '';

    if (asksFees) {
      if (bandIds.length > 0) {
        const feeBlocks = bandIds
          .map((id) => liveFees.find((f) => f.bandId === id))
          .filter(Boolean)
          .map((band) => {
            const heading =
              lang === 'tamil'
                ? `### ${band.label} — கட்டண விவரம்`
                : lang === 'tanglish'
                  ? `### ${band.label} — Fee Details`
                  : `### ${band.label} Fee Structure (Live INR)`;
            return `${heading}\n\n- **Annual Tuition:** ${formatINR(band.annualFee)} / year\n- **Term-Wise Plan (3 Installments):** ${formatINR(band.termFee)} per term\n- **Books & Learning Kit:** ${formatINR(band.kitFee)}`;
          })
          .join('\n\n');
        sections.push(
          `${feeBlocks}\n\nZero-cost monthly UPI/EMI plans and a **10% sibling concession** are also available.${stamp}`
        );
      } else {
        sections.push(formatFeeSummaryMarkdown(liveFees, liveFeeState.updatedAt));
      }
      citations.push({
        id: 'rag-fees-live',
        title: 'Live Annual Fee Schedule',
        route: '/admissions/fees',
        routeLabel: 'View Fee Structure',
      });
    }

    if (asksTimings) {
      if (bandIds.length > 0) {
        const timingBlocks = bandIds
          .map((id) => GRADE_BANDS.find((b) => b.id === id))
          .filter(Boolean)
          .map((stage) => {
            const extraDoubt =
              stage.id === 'sslc'
                ? '\n- **Doubt Clinics:** Dedicated evening doubt rooms (**05:00 PM – 06:30 PM IST**)'
                : '';
            return `### ${stage.title} (${stage.grades}) — Live IST Class Timings\n\n- **Daily Window:** **${stage.istHours}**\n- **Teaching Language:** ${stage.teachingLanguage}\n- **Recorded Replays:** Every live session is recorded in HD for anytime revision.${extraDoubt}`;
          })
          .join('\n\n');
        sections.push(timingBlocks);
      } else {
        const rows = GRADE_BANDS.map((b) => `- **${b.title} (${b.grades}):** ${b.istHours}`).join('\n');
        sections.push(
          `### Live Class Timings (IST)\n\n${rows}\n\nSessions include regular screen breaks, work smoothly on **4G (5 Mbps)**, and are recorded in HD for revision.`
        );
      }
      citations.push({
        id: 'cite-schedule',
        title: 'Daily Live Schedule (IST)',
        route: '/how-it-works/daily-schedule',
        routeLabel: 'Daily Schedule',
      });
    }

    if (asksSubjects && bandIds.length > 0) {
      const subjBlocks = bandIds
        .map((id) => GRADE_BANDS.find((b) => b.id === id))
        .filter(Boolean)
        .map((stage) => `### ${stage.title} (${stage.grades}) — Subjects\n\n${stage.subjects.join(', ')}`)
        .join('\n\n');
      if (subjBlocks) {
        sections.push(subjBlocks);
        citations.push({
          id: 'cite-curr',
          title: 'Curriculum & Subjects',
          route: '/curriculum',
          routeLabel: 'Explore Curriculum',
        });
      }
    }

    if (asksStreams) {
      const hsc = GRADE_BANDS.find((b) => b.id === 'hsc');
      if (hsc?.streams) {
        sections.push(
          `### Higher Secondary (HSC Classes 11–12) Streams\n\n${hsc.streams.map((s) => `- **${s.name}:** ${s.subjects}`).join('\n')}`
        );
        citations.push({
          id: 'cite-hsc',
          title: 'HSC Streams & Curriculum',
          route: '/curriculum',
          routeLabel: 'Explore Curriculum',
        });
      }
    }

    return {
      text: `${tag}${sections.join('\n\n')}`,
      citations,
    };
  }

  // 11. Sample daily timetable vs grade-wise IST class timings
  if (/\b(timetable|time table|daily class schedule|daily routine|period|lunch break|screen break|day in the life|sample schedule)\b/.test(lower)) {
    const windows = GRADE_BANDS.map((b) => `- **${b.title} (${b.grades}):** ${b.istHours}`).join('\n');
    const rows = SAMPLE_IST_TIMETABLE.map((slot) => `- **${slot.time}** — ${slot.activity} *(${slot.type})*`).join('\n');
    return {
      text: `${tag}### Daily Class Schedule (IST)\n\n**Stage-Wise Live Windows:**\n${windows}\n\n**Sample Daily Timetable:**\n${rows}`,
      citations: [
        { id: 'cite-timetable', title: 'Daily Live Schedule (IST)', route: '/how-it-works/daily-schedule', routeLabel: 'Daily Schedule' },
      ],
    };
  }

  if (/\b(timing|timings|time|schedule|hours|ist|morning|doubt clinic|doubt room)\b|நேரம்/.test(lower)) {
    if (bandId) {
      const stage = GRADE_BANDS.find((b) => b.id === bandId);
      if (stage) {
        return {
          text: `${tag}### ${stage.title} (${stage.grades}) — Live IST Class Timings\n\n- **Daily Window:** **${stage.istHours}**\n- **Teaching Language:** ${stage.teachingLanguage}\n- **Recorded Replays:** Every session is recorded in HD for anytime revision.\n- **Doubt Support:** Interactive evening doubt-clearing support included.`,
          citations: [
            { id: 'cite-schedule', title: `${stage.title} Schedule`, route: '/how-it-works/daily-schedule', routeLabel: 'Daily Schedule' },
          ],
        };
      }
    }
    const rows = GRADE_BANDS.map((b) => `- **${b.title} (${b.grades}):** ${b.istHours}`).join('\n');
    return {
      text: `${tag}### Live Class Timings (IST)\n\n${rows}\n\nSessions include regular screen breaks, work smoothly on **4G (5 Mbps)**, and are recorded in HD for revision.`,
      citations: [
        { id: 'cite-schedule', title: 'Daily Live Schedule (IST)', route: '/how-it-works/daily-schedule', routeLabel: 'Daily Schedule' },
      ],
    };
  }

  // 12. Specific campus / district / PIN code lookup from SOUTH_INDIA_SCHOOLS
  const matchedCampus = findMatchingCampus(query);
  if (matchedCampus) {
    return {
      text: `${tag}### ${matchedCampus.name}\n\n- **Location:** ${matchedCampus.district}, ${matchedCampus.state}\n- **Board:** ${matchedCampus.boardName}\n- **Grades:** ${matchedCampus.grades}\n- **Learning Modes:** ${matchedCampus.modes.join(' • ')}\n- **IST Timings:** ${matchedCampus.istWindow}\n- **Starting Annual Fee:** ${formatINR(matchedCampus.annualFeeFromINR)}/yr *(verify grade-wise fees in Find School)*\n- **PIN Codes Covered:** ${matchedCampus.pinCodes.join(', ')}\n- **Highlights:** ${matchedCampus.highlights.join(' | ')}\n- **Seats Available:** ${matchedCampus.seatsAvailable}`,
      citations: [
        { id: `campus-${matchedCampus.id}`, title: matchedCampus.name, route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 13. Student clubs, arts, coding guild & cultural events
  if (/\b(club|clubs|extracurricular|co-curricular|tamil mandram|muthamizh|coding guild|robotics|carnatic|music|arts|kalai|pongal|hackathon|expo|event|events|activity|activities)\b/.test(lower)) {
    const clubs = STUDENT_CLUBS.map((c) => `- **${c.name}** *(${c.grades} • ${c.scheduleIST})* — ${c.description}`).join('\n');
    const events = STUDENT_EVENTS.map((e) => `- **${e.title}** (${e.month}) — ${e.format}`).join('\n');
    return {
      text: `${tag}### Student Clubs & Annual Events\n\n${clubs}\n\n**Key Annual Events:**\n${events}`,
      citations: [
        { id: 'cite-clubs', title: 'Student Life & Clubs', route: '/student-life', routeLabel: 'Student Life' },
      ],
    };
  }

  // 14. Books, kits, craft box & study material delivery
  if (/\b(book|books|textbook|textbooks|workbook|workbooks|kit|kits|craft box|study material|materials|ship|dispatch|delivery)\b/.test(lower)) {
    return {
      text: `${tag}### Textbooks, Digital Workbooks & Learning Kits\n\n- **Foundation (LKG & UKG):** A physical **activity & craft box** is shipped directly to your home across South India.\n- **Primary – Higher Secondary:** Term-wise **Samacheer Kalvi digital workbooks** plus physical textbooks/kits dispatched within **3–5 days** after admission confirmation.\n- **Kit Fee:** Ranges from **₹1,500 (LKG–UKG)** to **₹3,000 (Classes 11–12)**.`,
      citations: [
        { id: 'cite-kits', title: 'Admissions & Kit Dispatch', route: '/admissions', routeLabel: 'Admissions' },
      ],
    };
  }

  // 15. Exams, mock series, SSLC/HSC board prep, NEET/JEE/CUET
  if (/\b(exam|exams|public exam|mock|mock test|assessment|neet|jee|cuet|ca foundation|career|counselling|entrance exam|admission test)\b/.test(lower)) {
    if (/\b(entrance exam|admission test|interview|readiness)\b/.test(lower)) {
      return {
        text: `${tag}**Is there an entrance exam?**\n\n**No stressful entrance exam** is required for **LKG to Class 8**. Instead, admissions include a friendly **20-minute Tamil & English Academic Readiness Interaction** with our Academic Counsellor within 48 hours of submitting your application.`,
        citations: [
          { id: 'cite-adm', title: 'Admissions Process', route: '/admissions', routeLabel: 'Admissions' },
        ],
      };
    }
    return {
      text: `${tag}### Examinations & Competitive Prep\n\n- **Classes 1–8:** Continuous formative checks, Quarterly & Half-Yearly Samacheer evaluations, and unit mastery quizzes.\n- **Class 10 (SSLC):** Complete syllabus mastery by **December**, **5 full-syllabus mock exam cycles** with paper evaluation, and evening doubt clinics (` + '`05:00 PM – 06:30 PM IST`' + `).\n- **Classes 11–12 (HSC):** Live lab demos, past-year board papers, integrated **NEET, JEE, CUET / CA foundation mentoring**, and engineering/medical counselling guidance.`,
      citations: [
        { id: 'cite-exams', title: 'SSLC & HSC Academic Programs', route: '/curriculum', routeLabel: 'Explore Curriculum' },
      ],
    };
  }

  // 16. HSC Streams / Groups (Classes 11–12)
  if (/\b(stream|streams|group|groups|bio.?maths|computer science group|commerce|accountancy|humanities|arts group|\+1|\+2)\b/.test(lower)) {
    const hsc = GRADE_BANDS.find((b) => b.id === 'hsc');
    const streams = (hsc?.streams || []).map((s) => `- **${s.name}:** ${s.subjects}`).join('\n');
    return {
      text: `${tag}### Higher Secondary (HSC Classes 11–12) Streams\n\n${streams}`,
      citations: [
        { id: 'cite-hsc', title: 'HSC Streams & Curriculum', route: '/curriculum', routeLabel: 'Explore Curriculum' },
      ],
    };
  }

  // 17. Teachers / educators / faculty / qualifications
  if (/\b(teacher|teachers|faculty|educator|educators|mentor|mentors|qualification|qualifications|b\.?ed|tet)\b|ஆசிரியர்/.test(lower)) {
    const items = EDUCATOR_PILLARS.map((p) => `- **${p.title}:** ${p.detail}`).join('\n');
    return {
      text: `${tag}### About KalviNet Academy Teachers & Educators\n\n${items}\n\n**Parent Connect:** Monthly 1-on-1 Tamil–English PTM video sessions run from **06:00 PM – 08:00 PM IST**.`,
      citations: [
        { id: 'cite-teachers', title: 'Teachers & Parent Partners', route: '/parents-teachers', routeLabel: 'Teachers & Parents' },
      ],
    };
  }

  // 18. Attendance / PTM / Parent portal / Screen wellness
  if (/\b(attendance|parent portal|track|progress|ptm|parent.?teacher|screen.?time|eye.?rest|stress|wellness|homework)\b/.test(lower)) {
    const resList = LEARNING_COACH_RESOURCES.map((r) => `- **${r.title}** *(${r.audience})* — ${r.description}`).join('\n');
    return {
      text: `${tag}### Parent Tracking, PTM & Screen Wellness\n\n${resList}`,
      citations: [
        { id: 'cite-parents', title: 'Parents & Teachers', route: '/parents-teachers', routeLabel: 'Parent Resources' },
      ],
    };
  }

  // 19. Age criteria
  if (/\b(age|years old|july 31|dob|minimum age)\b|வயது/.test(lower)) {
    return {
      text: `${tag}### Age Criteria (Tamil Nadu Norms)\n\n- **LKG:** Completed **3.5 years** as of July 31\n- **UKG:** Completed **4.5 years** as of July 31\n- **Class 1:** Completed **5.5+ years** as of July 31\n\nFor Classes 2–12, students join with a Transfer Certificate (TC) and previous year marks card.`,
      citations: [
        { id: 'cite-faq-age', title: 'Age Criteria & Eligibility', route: '/faqs', routeLabel: 'View FAQs' },
      ],
    };
  }

  // 20. Transfer Certificate (TC) & EMIS
  if (/\b(transfer certificate|tc|emis|previous school|transfer)\b/.test(lower)) {
    return {
      text: `${tag}### Transfer Certificate (TC) & EMIS Transfer\n\nFor students joining **Classes 2–12**, our admissions desk coordinates directly with your previous recognized school to handle:\n- Original **Transfer Certificate (TC)** verification\n- **Tamil Nadu EMIS** student profile continuity update`,
      citations: [
        { id: 'cite-tc', title: 'Admissions & Transfer Checklist', route: '/admissions', routeLabel: 'Admissions Checklist' },
      ],
    };
  }

  // 21. Scholarships / sibling discounts / installments / UPI / EMI
  if (/\b(scholarship|scholarships|concession|discount|sibling|installment|installments|emi|upi|payment plan|monthly payment)\b/.test(lower)) {
    return {
      text: `${tag}### Scholarships & Payment Options\n\n- **Sibling Concession:** **10%** tuition fee concession\n- **Merit-cum-Means Scholarship:** Up to **50%** concession for deserving students from rural and semi-urban districts across Tamil Nadu\n- **Payment Plans:** Annual lump-sum, **Term-wise (3 installments)**, or **zero-cost monthly UPI/EMI** plans`,
      citations: [
        { id: 'cite-schol', title: 'Fees & Scholarships FAQ', route: '/faqs', routeLabel: 'Fees & Scholarships' },
      ],
    };
  }

  // 22. Document checklist
  if (/\b(document|documents|checklist|certificate|birth certificate|marks card|progress report|photo|photos|upload)\b/.test(lower)) {
    const docs = INDIAN_DOCUMENT_CHECKLIST.map((d) => `- **${d.name}** *(${d.requiredFor})* — ${d.notes}`).join('\n');
    return {
      text: `${tag}### Admissions Document Checklist\n\n${docs}`,
      citations: [
        { id: 'cite-docs', title: 'Admissions Checklist', route: '/admissions', routeLabel: 'Admissions Checklist' },
      ],
    };
  }

  // 23. Portal login / Student & Teacher credentials
  if (/\b(login|sign in|log in|student login|teacher login|username|password|credentials|parent id|kn-par)\b/.test(lower)) {
    return {
      text: `${tag}### Account Creation & Portal Login\n\n- **Parents / Guardians:** Create your account on **Enroll Now** (\`/enroll\`) to get a persistent **Enrolled Parent ID** (\`KN-PAR-XXXX\`).\n- **Students:** After you apply to a school via **Find School** and the school verifies your application, Student Portal **username & password** are emailed to the parent.\n- **Teachers:** Verified teachers receive login credentials directly from the official school administration email.`,
      citations: [
        { id: 'cite-enroll', title: 'Parent Enrollment', route: '/enroll', routeLabel: 'Enroll Now' },
        { id: 'cite-schools', title: 'Find School', route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 24. How to enroll / Admissions process (STRICTLY "how/steps/process/apply", NOT "who can join"!)
  if (/\b(how (?:to|can i|do i|should i) (?:enroll|apply|join)|admission process|admission steps|admissions work|enroll now|epdi enroll|eppadi enroll|epdi apply|apply now)\b|சேர்க்கை/.test(lower)) {
    const steps = ADMISSION_STEPS.map((s) => `${s.step}. **${s.title}** *(${s.timeline})* — ${s.description}`).join('\n');
    return {
      text: `${tag}### How Admissions & Enrollment Work\n\n${steps}`,
      citations: [
        { id: 'cite-enroll', title: 'Parent Enrollment', route: '/enroll', routeLabel: 'Enroll Now' },
        { id: 'cite-admissions', title: 'Admissions Checklist', route: '/admissions', routeLabel: 'Admissions' },
      ],
    };
  }

  // 25. Academic Calendar
  if (/\b(calendar|term i|term ii|term iii|term 1|term 2|term 3|quarterly|half-yearly|half yearly|annual exam|inauguration|when does.*start|academic year|reopen|2026|2027)\b/.test(lower)) {
    const cal = ACADEMIC_CALENDAR_IST.map((c) => `- **${c.month}:** ${c.milestone}`).join('\n');
    return {
      text: `${tag}### Academic Calendar (2026–27, IST)\n\n${cal}`,
      citations: [
        { id: 'cite-cal', title: 'Academic Calendar', route: '/admissions', routeLabel: 'Admissions & Calendar' },
      ],
    };
  }

  // 26. Grade-specific subjects / curriculum overview
  if (/\b(curriculum|samacheer|subject|subjects|syllabus|stem|coding)\b|பாடம்|பாடத்திட்டம்|சமச்சீர்/.test(lower)) {
    if (bandId) {
      const stage = GRADE_BANDS.find((b) => b.id === bandId);
      if (stage) {
        return {
          text: `${tag}### ${stage.title} (${stage.grades}) — Curriculum & Subjects\n\n- **Board:** ${stage.board}\n- **Age Range:** ${stage.ageRange}\n- **Teaching Language:** ${stage.teachingLanguage}\n- **Subjects:** ${stage.subjects.join(', ')}\n\n${stage.summary}`,
          citations: [
            { id: 'cite-curr', title: `${stage.title} Curriculum`, route: '/curriculum', routeLabel: 'Explore Curriculum' },
          ],
        };
      }
    }
    const summary = GRADE_BANDS.map((b) => `- **${b.title} (${b.grades}):** ${b.subjects.join(', ')}`).join('\n');
    return {
      text: `${tag}### Curriculum & Subjects (Samacheer Kalvi, LKG–Class 12)\n\n${summary}`,
      citations: [
        { id: 'cite-curr', title: 'Curriculum & Subjects', route: '/curriculum', routeLabel: 'Explore Curriculum' },
      ],
    };
  }

  // 27. Specific grade summary (e.g. "Tell me about LKG", "What is offered in Middle School?")
  if (bandId) {
    const stage = GRADE_BANDS.find((b) => b.id === bandId);
    if (stage) {
      return {
        text: `${tag}### ${stage.title} (${stage.grades})\n\n${stage.summary}\n\n- **Age Range:** ${stage.ageRange}\n- **Board:** ${stage.board}\n- **IST Hours:** ${stage.istHours}\n- **Highlights:** ${stage.highlights.join(' • ')}`,
        citations: [
          { id: `cite-band-${stage.id}`, title: stage.title, route: '/programs', routeLabel: 'View Programs' },
        ],
      };
    }
  }

  // 28. Regional coverage / states / districts list
  if (/\b(district|districts|state|states|south india|tamil nadu|kerala|karnataka|andhra|telangana|puducherry|pin code|pincode|area|find school|region|regions|where are you|which states|locations)\b/.test(lower)) {
    const regChunk = SCHOOL_RAG_CHUNKS.find((c) => c.id === 'rag-schools-regions');
    return {
      text: `${tag}${regChunk.content}`,
      citations: [
        { id: 'cite-schools', title: 'Find School Directory', route: '/schools', routeLabel: 'Find School' },
      ],
    };
  }

  // 29. Contact email / tech setup / internet requirements (NO phone number or street address!)
  if (/\b(contact|email|mail|support hours|helpdesk|internet|4g|wifi|hotspot|bandwidth|mbps|laptop|tablet|smartphone|device|requirements)\b/.test(lower)) {
    return {
      text: `${tag}### Support & Technology Requirements\n\n- **Admissions Email:** ${brandConfig.contact.email}\n- **Support Hours:** ${brandConfig.contact.supportHours}\n- **Device & Network:** Runs smoothly on any laptop, tablet, or smartphone over standard **4G mobile data (5 Mbps)** or home broadband, with HD recordings.`,
      citations: [
        { id: 'cite-tech', title: 'Technology & Setup', route: '/how-it-works/technology', routeLabel: 'Tech Setup' },
        { id: 'cite-contact', title: 'Contact Us', route: '/about/contact', routeLabel: 'Contact' },
      ],
    };
  }

  // 30. General "About / What is KalviNet Academy?" — ONLY for genuine overview questions!
  if (/^\s*(about|what is kalvinet|tell me about kalvinet|who are you|overview|what does kalvinet do|what is this website)\b/.test(lower)) {
    const ov = SCHOOL_RAG_CHUNKS.find((c) => c.id === 'rag-overview');
    return {
      text: `${tag}${ov.content}`,
      citations: [{ id: 'cite-about', title: 'About KalviNet Academy', route: '/about', routeLabel: 'About Us' }],
    };
  }

  // 30b. Check published admin custom documents (word-boundary matching on specific content words)
  const genericDocWords = new Set(['child', 'children', 'class', 'classes', 'student', 'students', 'parent', 'parents', 'online', 'live', 'school']);
  const specificTokens = contentTokens.filter((w) => w.length >= 3 && !genericDocWords.has(w));
  const adminMatches = getPublishedAdminRagDocs()
    .map((doc) => {
      const hay = `${doc.title} ${doc.content_text} ${doc.section}`.toLowerCase();
      const hits = specificTokens.filter((w) => {
        const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`\\b${escaped}\\b`).test(hay);
      }).length;
      return { doc, hits };
    })
    .filter((x) => x.hits >= 2)
    .sort((a, b) => b.hits - a.hits);

  if (adminMatches.length > 0) {
    const topDoc = adminMatches[0].doc;
    return {
      text: `${tag}**${topDoc.title}**\n\n${topDoc.content_text}`,
      citations: [
        {
          id: `admin-${topDoc.document_id}`,
          title: topDoc.title,
          route: topDoc.url || '/admissions',
          routeLabel: topDoc.section || 'Official Update',
        },
      ],
    };
  }

  // 31. Full-website RAG search across all approved pages, services, teachers, regions & FAQs
  const siteMatches = searchFullWebsite(query, 2);
  if (siteMatches.length > 0) {
    const primary = siteMatches[0];
    const citations = siteMatches.map((m) => ({
      id: m.id,
      title: m.title,
      route: m.route,
      routeLabel: m.routeLabel,
    }));
    return {
      text: `${tag}${primary.content}`,
      citations,
    };
  }

  // Fallback chunk search over FAQs, clubs, campuses & base chunks
  const matched = retrieveSchoolChunks(query, 1);
  if (matched.length > 0 && matched[0].id !== 'rag-fees-live') {
    return {
      text: `${tag}${matched[0].content}`,
      citations: [
        {
          id: matched[0].id,
          title: matched[0].title,
          route: matched[0].route,
          routeLabel: matched[0].routeLabel,
        },
      ],
    };
  }

  // 32. Never return a dead-end "could not find" message — always surface the closest relevant website section!
  const bestFallback = searchFullWebsite('why choose digital schooling tamil samacheer', 1)[0]
    || SITE_WIDE_KNOWLEDGE_INDEX[0];
  if (bestFallback) {
    return {
      text: `${tag}Here is the most relevant information from the **KalviNet Academy** website for **"${query}"**:\n\n${bestFallback.content}\n\n*You can also ask about **fees for any grade**, **IST class timings**, **admissions & TC**, **teachers**, or **HSC streams**.*`,
      citations: [
        { id: bestFallback.id, title: bestFallback.title, route: bestFallback.route, routeLabel: bestFallback.routeLabel },
        { id: 'cite-faqs', title: 'Frequently Asked Questions', route: '/faqs', routeLabel: 'All FAQs' },
      ],
    };
  }

  return {
    text: `${tag}**KalviNet Academy** delivers live online Tamil-first schooling across **LKG–Class 12** aligned with **Tamil Nadu Samacheer Kalvi**.\n\nAsk me about **fees, IST timings, admissions, TC/EMIS, teachers, curriculum, student clubs, or devices**.`,
    citations: [
      { id: 'cite-faqs', title: 'Frequently Asked Questions', route: '/faqs', routeLabel: 'All FAQs' },
      { id: 'cite-contact', title: 'Contact & Support', route: '/about/contact', routeLabel: 'Contact Us' },
    ],
  };
}

function buildSimulatedLearningReply(query) {
  const q = query.toLowerCase();
  const lang = detectLanguageTone(query);

  if (q.includes('quadratic') || q.includes('x^2') || q.includes('formula') || q.includes('roots')) {
    const wantsPython = q.includes('python') || q.includes('code');
    const pythonAddOn = wantsPython
      ? `\n\n**Python Verification:**\n\`\`\`python\nimport math\n\na, b, c = 1, -5, 6\ndisc = b**2 - 4*a*c\nx1 = (-b + math.sqrt(disc)) / (2*a)\nx2 = (-b - math.sqrt(disc)) / (2*a)\nprint("Roots:", x1, x2)\n\`\`\``
      : '';
    return `### Quadratic Formula & Step-by-Step Solution

For any standard quadratic equation $ax^2 + bx + c = 0$ (where $a \\neq 0$), the roots are given by:

$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

**Example:** Solve $x^2 - 5x + 6 = 0$

1. Identify coefficients: $a = 1$, $b = -5$, $c = 6$.
2. Compute the discriminant: $\\Delta = b^2 - 4ac = (-5)^2 - 4(1)(6) = 25 - 24 = 1$.
3. Substitute into the formula:

$$x = \\frac{5 \\pm \\sqrt{1}}{2} = \\frac{5 \\pm 1}{2}$$

- $x_1 = \\frac{5 + 1}{2} = 3$
- $x_2 = \\frac{5 - 1}{2} = 2$

**Tamil Quick Tip:** $b^2 - 4ac$ என்பதே **தன்மைகாட்டி (Discriminant)**. இதன் மதிப்பு $0$-ஐ விட அதிகமாக இருந்தால் இரு வெவ்வேறு மெய் மூலங்கள் கிடைக்கும்.${pythonAddOn}`;
  }

  if (q.includes('python') || q.includes('loop') || q.includes('table') || q.includes('code') || q.includes('programming')) {
    return `### Python \`for\` Loop Example (Class 8 Computer Science)

Here is a clean Python program using a \`for\` loop and \`range()\` to print the multiplication table of \`5\`:

\`\`\`python
# Print the multiplication table of a number
number = 5

for i in range(1, 11):
    product = number * i
    print(f"{number} x {i} = {product}")
\`\`\`

**How it works:**
- \`range(1, 11)\` generates integers from \`1\` through \`10\` (stopping before \`11\`).
- On each iteration, \`i\` multiplies with \`number\` and prints one clean row.
- **Complexity:** Runs in $O(n)$ time for $n$ table rows.`;
  }

  if (q.includes('newton') || q.includes('force') || q.includes('physics') || lang === 'tanglish') {
    return `### Newton's Second Law — Simple Explanation (Tanglish + English)

**Core Rule:** Oru porul mela kudukura **Force ($F$)** adhoda **Mass ($m$)** matrum **Acceleration ($a$)**-a depend pannum!

$$F = m \\times a$$

- **Real-life example:** Oru kaali shopping cart-a push panna romba kammi force pothum ($m$ kammi). Adhey cart-la neraya books vachitu push panna adhiga force venum ($m$ adhigam).
- **SI Unit:** Force is measured in **Newton ($\\text{N}$)**, where $1\\text{ N} = 1\\text{ kg}\\cdot\\text{m/s}^2$.`;
  }

  if (q.includes('photosynthesis')) {
    return `### Photosynthesis — Simple Explanation

**Photosynthesis** is the process by which green plants make their own food using sunlight, water, and carbon dioxide inside **chlorophyll**.

$$6CO_2 + 6H_2O \\xrightarrow{\\text{Sunlight}} C_6H_{12}O_6 + 6O_2$$

- **Inputs:** Carbon dioxide ($CO_2$), Water ($H_2O$), Sunlight
- **Outputs:** Glucose ($C_6H_{12}O_6$ — plant food) and Oxygen ($O_2$ — released to the air)
- **Tamil Term:** ஒளிச்சேர்க்கை (Photosynthesis).`;
  }

  if (lang === 'tamil') {
    return `### கல்விநெட் கற்றல் உதவியாளர் (தமிழ் விளக்கம்)

உங்கள் கேள்வி: **"${query}"**

தமிழ் வழிச் சமச்சீர் கல்வி மாணவர்களுக்காக, கணிதம், அறிவியல், தமிழ் இலக்கணம் மற்றும் கணினி அறிவியல் ஆகிய பாடங்களை எளிய தமிழிலும் ஆங்கிலக் கலைச்சொற்களுடனும் கற்கலாம்.`;
  }

  return `### Study Helper Response

Here is a structured study breakdown for **"${query}"**:

1. **Core Concept:** Break the topic down into its key definition, cause-and-effect relationship, and everyday example.
2. **Formula / Rule Check:** Verify units and boundary conditions (e.g., $v = u + at$ in kinematics).
3. **Exam Tip:** Pair clear English technical terms with your Tamil conceptual understanding.`;
}

export const kalviAiService = {
  async streamChat({
    query,
    mode = 'auto',
    history = [],
    forceError = false,
    signal,
    onToken,
    onMeta,
  }) {
    const trimmed = query.trim();
    if (!trimmed) {
      throw new Error('Please enter a question before sending.');
    }

    const lower = trimmed.toLowerCase();
    if (BLOCKED_SAFETY_TERMS.some((term) => lower.includes(term))) {
      const safeMsg =
        '**Safety Notice:** Please do not share personal Aadhaar numbers, OTPs, bank cards, or sensitive child identity details in chat. Ask about school admissions, fees, or study concepts instead.';
      onMeta?.({ detectedMode: 'school', citations: [], isSimulated: true });
      onToken?.(safeMsg);
      return { content: safeMsg, detectedMode: 'school', citations: [], isSimulated: true };
    }

    if (!API_CONFIG.useMock) {
      const endpoint = `${API_CONFIG.baseUrl.replace(/\/$/, '')}/api/ai/chat/stream`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode,
          history: history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
        signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let detectedMode = mode === 'learning' ? 'learning' : 'school';
      let citations = [];
      let accumulated = '';
      let currentEvent = 'message';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const rawData = line.slice(5).trim();
            if (!rawData) continue;
            const parsed = JSON.parse(rawData);
            if (currentEvent === 'meta') {
              detectedMode = parsed.detected_mode || detectedMode;
              citations = (parsed.citations || []).map((c) => ({
                id: c.id,
                title: c.title,
                route: c.route,
                routeLabel: c.route_label || c.routeLabel || c.title,
              }));
              onMeta?.({ detectedMode, citations, isSimulated: false });
            } else if (currentEvent === 'delta') {
              accumulated += parsed.token || '';
              onToken?.(accumulated);
            } else if (currentEvent === 'error') {
              throw new Error(parsed.message || 'Kalvi AI backend stream failed.');
            }
          }
        }
      }

      return {
        content: accumulated,
        detectedMode,
        citations,
        isSimulated: false,
      };
    }

    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, 350);
      signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });

    if (forceError) {
      throw new Error('Simulated connection timeout while reaching Kalvi AI. Please click Retry.');
    }

    const detectedMode = classifyQuestion(trimmed, mode);
    let fullText = '';
    let citations = [];

    if (detectedMode === 'school') {
      const result = buildGroundedSchoolAnswer(trimmed);
      fullText = result.text;
      citations = result.citations;
    } else {
      fullText = buildSimulatedLearningReply(trimmed);
    }

    onMeta?.({ detectedMode, citations, isSimulated: true });

    const parts = fullText.split(/(\s+)/);
    let accumulated = '';
    for (let i = 0; i < parts.length; i += 3) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      accumulated += parts.slice(i, i + 3).join('');
      onToken?.(accumulated);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }

    return {
      content: fullText,
      detectedMode,
      citations,
      isSimulated: true,
    };
  },
};

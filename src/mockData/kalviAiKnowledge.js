import { brandConfig } from '@/config/brand.config';
import { FEE_SCHEDULE_INR } from '@/mockData/admissions';
import { FAQ_ITEMS } from '@/mockData/faqs';
import { HSC_STREAMS_CONFIG } from '@/mockData/academicDiscovery';
import { formatINR } from '@/utils/formatters';

export const KALVI_AI_SUGGESTIONS = [
  {
    id: 'fees',
    mode: 'school',
    label: 'What is the annual INR fee structure?',
    prompt: 'What is the grade-wise INR fee structure at KalviNet Academy?',
  },
  {
    id: 'enroll',
    mode: 'school',
    label: 'How do admissions & enrollment work?',
    prompt: 'How do I enroll as a parent and apply to a school in Tamil Nadu?',
  },
  {
    id: 'math-katex',
    mode: 'learning',
    label: 'Explain the quadratic formula with steps',
    prompt: 'Explain the quadratic formula and solve x^2 - 5x + 6 = 0 step by step.',
  },
  {
    id: 'python-code',
    mode: 'learning',
    label: 'Python loop example for Class 8 CS',
    prompt: 'Show a Python for-loop example to print multiplication tables for Class 8.',
  },
  {
    id: 'tanglish',
    mode: 'learning',
    label: 'Newton 2nd law Tanglish-la explain pannu',
    prompt: 'Newton second law of motion-a easy-a Tanglish-la explain pannu.',
  },
  {
    id: 'tamil-lang',
    mode: 'school',
    label: 'தமிழ் வழி கல்வி & பாடத்திட்டம்',
    prompt: 'கல்விநெட் அகாடமியில் தமிழ் வழிக் கல்வி மற்றும் சமச்சீர் கல்வி பாடத்திட்டம் எப்படி இருக்கும்?',
  },
];

export const SCHOOL_RAG_CHUNKS = [
  {
    id: 'rag-overview',
    title: 'KalviNet Academy — Tamil-First Digital Schooling (LKG – Class 12)',
    route: '/about',
    routeLabel: 'About the School',
    keywords: ['overview', 'mission', 'vision', 'about us', 'who are you', 'கல்விநெட்'],
    content: `**${brandConfig.name}** delivers live online schooling from **LKG, UKG, and Classes 1 to 12** aligned with **Tamil Nadu State Board (Samacheer Kalvi)**.\n\n- **Primary Teaching Language:** ${brandConfig.primaryTeachingLanguage} (with English for language learning & technical terms)\n- **Interface Language:** ${brandConfig.interfaceLanguage}\n- **Schedule:** Morning & afternoon **IST (UTC+05:30)** live cohorts (${brandConfig.contact.supportHours})`,
  },
  {
    id: 'rag-fees',
    title: 'Grade-Wise Annual INR Fee Structure (Live Source)',
    route: '/admissions/fees',
    routeLabel: 'View Fee Structure',
    keywords: ['fee', 'fees', 'inr', 'tuition', 'cost', 'price', 'installment', 'term', 'scholarship', 'evlo', 'kattanam', 'பணம்', 'கட்டணம்'],
    content: `Here is the **current KalviNet Academy annual fee structure (INR)**:\n\n${FEE_SCHEDULE_INR.map((f) => `- **${f.label}:** ${formatINR(f.annualFee)} / year *(Term: ${formatINR(f.termFee)}, Kit: ${formatINR(f.kitFee)})*`).join('\n')}\n\nTerm-wise (3 installments) and zero-cost monthly UPI/EMI plans are available.`,
  },
  {
    id: 'rag-enroll-apply',
    title: 'Parent Enrollment, Login & School Application Flow',
    route: '/enroll',
    routeLabel: 'Enroll Now',
    keywords: ['enroll', 'apply', 'admission', 'admissions', 'parent account', 'kn-par', 'portal', 'credentials', 'username', 'password', 'சேர்க்கை'],
    content: `1. **Parent Account Creation:** Only **Parents or Legal Guardians** can create an account on **Enroll Now** (\`/enroll\`), which issues a persistent **Enrolled Parent ID** (\`KN-PAR-XXXX\`).\n2. **Browse & Apply:** Once signed in, open **Find School** (\`/schools\`), filter by State, District, PIN code, Grade, and Curriculum, review **School Area**, **Subjects**, and **Fee Structure**, and click **Apply Now**.\n3. **Student & Teacher Access:** After school application verification, Student Portal credentials are sent to the parent's registered email. Verified teachers receive credentials via official school administration email.`,
  },
  {
    id: 'rag-schools-regions',
    title: 'South India Service Regions & Schools',
    route: '/schools',
    routeLabel: 'Find School',
    keywords: ['district', 'chennai', 'coimbatore', 'madurai', 'trichy', 'salem', 'tamil nadu', 'kerala', 'karnataka', 'andhra', 'telangana', 'puducherry', 'pin', 'area', 'find school', 'enga', 'school list'],
    content: `**Tamil Nadu (All 38 Districts)** is our active focus with live regional cohorts in Chennai, Coimbatore, Madurai, Tiruchirappalli, Salem, Tirunelveli, Vellore, and Thanjavur.\n\nOther South Indian regions (**Puducherry, Kerala, Karnataka, Andhra Pradesh, and Telangana**) are marked as **Planned Regional Expansion** in the Program Finder—you can explore district availability without false claims of physical campuses.`,
  },
  {
    id: 'rag-curriculum-hsc',
    title: 'Curriculum, Subjects & Higher Secondary Streams (Classes 11–12)',
    route: '/curriculum',
    routeLabel: 'Explore Curriculum',
    keywords: ['curriculum', 'subject', 'subjects', 'stream', 'streams', '11', '12', 'hsc', 'sslc', 'bio', 'computer', 'commerce', 'humanities', 'stem', 'coding', 'பாடம்', 'பாடத்திட்டம்'],
    content: `Core subjects across Classes 1–10 include **Tamil, English, Mathematics, Science, Social Science, and Computer Science** aligned to Samacheer Kalvi Term I–III.\n\nFor **Classes 11–12 (HSC)**, four structured streams are offered:\n${HSC_STREAMS_CONFIG.map((s) => `- **${s.code}: ${s.name}** — ${s.coreSubjects.join(', ')}`).join('\n')}`,
  },
  {
    id: 'rag-teachers-tech',
    title: 'Faculty, Class Timing & Home Technology Requirements',
    route: '/how-it-works/technology',
    routeLabel: 'Technology & Setup',
    keywords: ['teacher', 'teachers', 'faculty', 'tet', 'bed', 'laptop', 'phone', 'tablet', 'internet', '4g', 'wifi', 'bandwidth', 'timing', 'ist', 'schedule', 'live', 'recorded', 'safety', 'tc', 'emis'],
    content: `- **Educators:** TN TET & B.Ed. qualified faculty teaching live in clear Tamil and bridging to English exam terminology.\n- **Device & Network:** Works smoothly on a laptop, tablet, or smartphone over standard **4G mobile data or home broadband**, with HD class recordings for anytime revision.\n- **Transfer Students:** Supports **Transfer Certificate (TC)** and **Tamil Nadu EMIS** continuity.\n- **Admissions Desk:** ${brandConfig.contact.email} (${brandConfig.contact.supportHours})`,
  },
];

export const FAQ_KNOWLEDGE_LIST = FAQ_ITEMS.map((item) => ({
  id: `faq-${item.id}`,
  title: item.question,
  route: '/faqs',
  routeLabel: 'All FAQs',
  keywords: item.question.toLowerCase().split(/\W+/).filter((w) => w.length > 3),
  content: `**${item.question}**\n\n${item.answer}`,
}));

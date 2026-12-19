import { FEE_SCHEDULE_INR } from '@/mockData/admissions';
import { formatINR } from '@/utils/formatters';

export const FAQ_CATEGORIES = [
  'All',
  'Curriculum & Tamil Medium',
  'Admissions & TC',
  'Fees & Scholarships',
  'IST Schedule & Tech',
];

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    category: 'Curriculum & Tamil Medium',
    question: 'Is the curriculum aligned with Tamil Nadu State Board (Samacheer Kalvi)?',
    answer:
      'Yes. Our core academic program for LKG, UKG, and Classes 1–12 is 100% aligned with SCERT Tamil Nadu Samacheer Kalvi textbooks, Term I–III structure, and SSLC/HSC Public Examination blueprints.',
  },
  {
    id: 'faq-2',
    category: 'Curriculum & Tamil Medium',
    question: 'What is the primary teaching language, and will my child learn English too?',
    answer:
      'Tamil is our primary teaching language—teachers explain concepts clearly in Tamil so students build deep understanding without rote memorization. At the same time, English is taught as a core language alongside bilingual STEM terminology so students excel in both Tamil and English.',
  },
  {
    id: 'faq-3',
    category: 'Curriculum & Tamil Medium',
    question: 'Do you plan to support CBSE or ICSE in the future?',
    answer:
      'Yes. Our platform is built on an extensible Indian curriculum framework. Tamil Nadu Samacheer Kalvi is our active primary curriculum today, with CBSE and additional Indian boards scheduled on our roadmap.',
  },
  {
    id: 'faq-4',
    category: 'Admissions & TC',
    question: 'How do Transfer Certificate (TC) and EMIS transfers work?',
    answer:
      'For students joining Classes 2–12, our admissions team coordinates directly with your previous school to process the Transfer Certificate (TC) and Tamil Nadu EMIS student profile update.',
  },
  {
    id: 'faq-5',
    category: 'Admissions & TC',
    question: 'What is the age criteria for LKG, UKG, and Class 1?',
    answer:
      'Following Tamil Nadu norms, children should have completed 3.5 years for LKG, 4.5 years for UKG, and 5.5+ years for Class 1 as of July 31 of the academic year.',
  },
  {
    id: 'faq-6',
    category: 'Fees & Scholarships',
    question: 'What are the annual fees in INR and are installment options available?',
    answer: `Annual tuition starts at ${FEE_SCHEDULE_INR.map((f) => `${formatINR(f.annualFee)}/year for ${f.label}`).join(', ')}. Term-wise (3 installments) and zero-cost monthly UPI/EMI plans are available.`,
  },
  {
    id: 'faq-7',
    category: 'Fees & Scholarships',
    question: 'Are merit or sibling scholarships offered?',
    answer:
      'Yes! We offer a 10% sibling concession and up to 50% merit-cum-means scholarships for deserving students from rural and semi-urban districts across Tamil Nadu.',
  },
  {
    id: 'faq-8',
    category: 'IST Schedule & Tech',
    question: 'What are the live class timings and internet requirements?',
    answer:
      'Live classes run in Indian Standard Time (IST) between 08:45 AM and 03:30 PM IST with generous screen breaks. Our adaptive classroom works smoothly even on a 4G mobile hotspot (5 Mbps), and every live session is recorded for revision.',
  },
];

import teacherKavithaImg from '@/assets/images/teacher-kavitha.jpg';
import teacherKavithaWebp from '@/assets/images/teacher-kavitha.webp';
import teacherKavithaAvif from '@/assets/images/teacher-kavitha.avif';
import teacherAravindhanImg from '@/assets/images/teacher-aravindhan.jpg';
import teacherAravindhanWebp from '@/assets/images/teacher-aravindhan.webp';
import teacherAravindhanAvif from '@/assets/images/teacher-aravindhan.avif';
import teacherPriyaImg from '@/assets/images/teacher-priyadharshini.jpg';
import teacherPriyaWebp from '@/assets/images/teacher-priyadharshini.webp';
import teacherPriyaAvif from '@/assets/images/teacher-priyadharshini.avif';
import teacherKarthikImg from '@/assets/images/teacher-karthik.jpg';
import teacherKarthikWebp from '@/assets/images/teacher-karthik.webp';
import teacherKarthikAvif from '@/assets/images/teacher-karthik.avif';

export const SOUTH_INDIA_STATES_DISTRICTS = {
  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Tiruchirappalli',
    'Salem',
    'Tirunelveli',
    'Vellore',
    'Thanjavur',
    'Erode',
  ],
  Puducherry: ['Puducherry', 'Karaikal'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Hosur Border Region'],
  Kerala: ['Kochi', 'Palakkad', 'Thiruvananthapuram'],
  'Andhra Pradesh': ['Tirupati', 'Chittoor', 'Vijayawada'],
  Telangana: ['Hyderabad', 'Secunderabad'],
};

export const TEACHER_PROFILES = [
  {
    id: 'kavitha',
    name: 'Kavitha Balasubramanian',
    role: 'Lead Tamil & Literature Educator',
    qualification: 'M.A. (Tamil), B.Ed., TN TET Qualified',
    district: 'Madurai',
    grades: 'Classes 6 – 12',
    photo: { avif: teacherKavithaAvif, webp: teacherKavithaWebp, fallback: teacherKavithaImg },
    bio: 'Specializes in Sangam literature, Ilakkanam, and helping students score 95+ in SSLC & HSC Tamil.',
  },
  {
    id: 'aravind',
    name: 'Aravindhan Sundaram',
    role: 'Senior Mathematics Mentor',
    qualification: 'M.Sc. (Mathematics), B.Ed.',
    district: 'Coimbatore',
    grades: 'Classes 8 – 12 (SSLC & HSC)',
    photo: { avif: teacherAravindhanAvif, webp: teacherAravindhanWebp, fallback: teacherAravindhanImg },
    bio: 'Breaks down Trigonometry, Calculus, and Geometry in clear everyday Tamil before bridging to English exam terms.',
  },
  {
    id: 'priyadharshini',
    name: 'Priyadharshini Natarajan',
    role: 'Primary & Early Years Specialist',
    qualification: 'B.Sc., Montessori & D.El.Ed.',
    district: 'Chennai',
    grades: 'LKG, UKG & Classes 1 – 5',
    photo: { avif: teacherPriyaAvif, webp: teacherPriyaWebp, fallback: teacherPriyaImg },
    bio: 'Creates joyful, story-led Tamil phonics and hands-on numeracy circles for young learners.',
  },
  {
    id: 'karthik',
    name: 'Karthik Veerappan',
    role: 'Physical Sciences & Coding Lead',
    qualification: 'M.Sc. (Physics), B.Ed.',
    district: 'Tiruchirappalli',
    grades: 'Classes 6 – 12',
    photo: { avif: teacherKarthikAvif, webp: teacherKarthikWebp, fallback: teacherKarthikImg },
    bio: 'Runs virtual Samacheer Kalvi practical demonstrations and Python logic workshops.',
  },
];

export const CLASSROOM_DEMO_SCENES = [
  {
    id: 'science',
    subject: 'Class 8 Science (Samacheer Kalvi)',
    topic: 'Force, Pressure & Atmospheric Equilibrium',
    teacher: 'Karthik Veerappan',
    tamilPrompt: '“ஒரு பரப்பளவின் மீது செயல்படும் செங்குத்து விசையே அழுத்தம் (Pressure = Force / Area).”',
    englishNote: 'Why do school bags have wide straps? Increasing area reduces pressure on the shoulders.',
    pollQuestion: 'If area doubles while force stays constant, pressure becomes:',
    pollOptions: ['Half (½)', 'Double (2×)', 'Unchanged'],
    correctIndex: 0,
  },
  {
    id: 'tamil',
    subject: 'Class 10 SSLC Tamil',
    topic: 'Thirukkural — Arivudaimai (Possession of Knowledge)',
    teacher: 'Kavitha Balasubramanian',
    tamilPrompt: '“எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள் மெய்ப்பொருள் காண்ப தறிவு.”',
    englishNote: 'Exam Focus: Identifying the core moral, poetic meter (Kural Venba), and 2-mark annotation.',
    pollQuestion: 'Which quality does this Thirukkural emphasize most?',
    pollOptions: ['Discernment of truth regardless of speaker', 'Memorizing ancient texts', 'Speaking loudly in debate'],
    correctIndex: 0,
  },
  {
    id: 'maths',
    subject: 'Class 12 HSC Mathematics',
    topic: 'Matrices & Determinants — Inverse Applications',
    teacher: 'Aravindhan Sundaram',
    tamilPrompt: '“ஒரு சதுர அணியின் அணிக்குணகம் (Determinant) பூஜ்ஜியம் இல்லையெனில் மட்டுமே நேர்மாறு (Inverse) காண முடியும்.”',
    englishNote: 'Board Blueprint Tip: Always verify |A| ≠ 0 first to secure the opening step mark.',
    pollQuestion: 'A square matrix A is invertible if and only if:',
    pollOptions: ['|A| ≠ 0', '|A| = 0', 'A is a zero matrix'],
    correctIndex: 0,
  },
];

export const SOUTH_INDIA_REGIONS = [
  {
    id: 'tn',
    name: 'Tamil Nadu (All 38 Districts)',
    hubs: 'Chennai, Coimbatore, Madurai, Trichy, Salem, Tirunelveli, Vellore, Thanjavur',
    coverage: 'Full-Time Live Online + Weekend Hybrid Practical Labs',
    curriculumNote: 'Primary home of SCERT Samacheer Kalvi & SSLC/HSC Public Exam centres.',
    istNote: '08:45 AM – 03:30 PM IST live blocks',
  },
  {
    id: 'py',
    name: 'Puducherry & Karaikal',
    hubs: 'Puducherry White Town, Karaikal',
    coverage: 'Full-Time Live Online + Weekend Hybrid Meetups',
    curriculumNote: 'Aligned with Puducherry & Tamil Nadu State Board syllabus.',
    istNote: '09:00 AM – 03:30 PM IST live blocks',
  },
  {
    id: 'ka',
    name: 'Karnataka (Bengaluru & Hosur Belt)',
    hubs: 'Bengaluru South, Electronic City, Hosur Border',
    coverage: 'Full-Time Live Online Campus',
    curriculumNote: 'Seamless Tamil-first Samacheer Kalvi continuity for relocating families.',
    istNote: '09:00 AM – 03:30 PM IST live blocks',
  },
  {
    id: 'kl',
    name: 'Kerala (Kochi, Palakkad & Trivandrum)',
    hubs: 'Palakkad Border & Kochi Diaspora Families',
    coverage: 'Full-Time Live Online Campus',
    curriculumNote: 'Supports Tamil-speaking families across Kerala with structured IST live classes.',
    istNote: '09:00 AM – 03:30 PM IST live blocks',
  },
  {
    id: 'ap',
    name: 'Andhra Pradesh (Tirupati, Chittoor & Coastal Belt)',
    hubs: 'Tirupati, Chittoor, Nellore, Vijayawada, Visakhapatnam',
    coverage: 'Full-Time Live Online Campus',
    curriculumNote: 'Accessible anywhere with 4G connectivity and recorded revision library.',
    istNote: '09:00 AM – 03:30 PM IST live blocks',
  },
  {
    id: 'ts',
    name: 'Telangana (Hyderabad & Secunderabad)',
    hubs: 'Hyderabad, Secunderabad, Warangal',
    coverage: 'Full-Time Live Online Campus',
    curriculumNote: 'Seamless Tamil-first Samacheer Kalvi continuity for families across Telangana.',
    istNote: '09:00 AM – 03:30 PM IST live blocks',
  },
];

export const DAY_IN_LIFE_SCHEDULES = {
  primary: {
    label: 'Primary (Classes 1 – 5)',
    summary: 'Short, engaging morning live blocks with screen breaks and hands-on afternoon practice.',
    slots: [
      { time: '09:00 AM – 09:40 AM IST', title: 'Morning Circle & Tamil Story / Ilakkanam', mode: 'Live' },
      { time: '09:45 AM – 10:25 AM IST', title: 'Mathematics Visual Lab', mode: 'Live' },
      { time: '10:25 AM – 10:50 AM IST', title: 'Offline Screen Break & Snack', mode: 'Break' },
      { time: '10:50 AM – 11:30 AM IST', title: 'Environmental Science (EVS) Discovery', mode: 'Live' },
      { time: '11:40 AM – 12:20 PM IST', title: 'English Phonics & Reading Fluency', mode: 'Live' },
      { time: '01:30 PM – 02:15 PM IST', title: 'Workbook Activity & Art Kit', mode: 'Self-Paced' },
    ],
  },
  hsc: {
    label: 'Higher Secondary (Classes 11 – 12 HSC)',
    summary: 'Rigorous board-aligned concept lectures, virtual lab practicals, and evening doubt clinics.',
    slots: [
      { time: '08:30 AM – 09:20 AM IST', title: 'Core Subject I (Physics / Accountancy)', mode: 'Live' },
      { time: '09:30 AM – 10:20 AM IST', title: 'Core Subject II (Mathematics / Commerce)', mode: 'Live' },
      { time: '10:35 AM – 11:25 AM IST', title: 'Core Subject III (Chemistry / CS / Biology)', mode: 'Live' },
      { time: '11:35 AM – 12:20 PM IST', title: 'Tamil Part I & English Part II', mode: 'Live' },
      { time: '02:00 PM – 03:15 PM IST', title: 'Samacheer Blueprint Practice & Mock Test', mode: 'Guided' },
      { time: '05:00 PM – 06:00 PM IST', title: '1:1 Doubt Clinic & NEET/JEE/CUET Bridge', mode: 'Mentoring' },
    ],
  },
};

export const PLACEHOLDER_TESTIMONIALS = [
  {
    id: 'pt-1',
    name: 'Meenakshi Sundaram (Placeholder)',
    role: 'Parent of Class 7 Student • Madurai, Tamil Nadu',
    quote:
      'Sample feedback: Having Science and Maths explained in clear Tamil first helped my daughter build real understanding without rote memorization.',
  },
  {
    id: 'pt-2',
    name: 'Karthikeyan R. (Placeholder)',
    role: 'Parent of LKG & Class 4 Students • Coimbatore, Tamil Nadu',
    quote:
      'Sample feedback: The IST morning schedule eliminates two hours of daily bus travel, and the physical activity kits arrive right before each term.',
  },
  {
    id: 'pt-3',
    name: 'Ananya V. (Placeholder)',
    role: 'Class 12 HSC Bio-Maths Student • Chennai, Tamil Nadu',
    quote:
      'Sample feedback: Weekly HSC mock tests and evening doubt rooms kept my board preparation calm and structured from home.',
  },
];

/**
 * Centralized Demonstration LMS Data
 * Structured for future backend LMS & WebRTC integration.
 * All classes indicate Tamil as the primary teaching language (except English language learning).
 */

export const LMS_STUDENT_PROFILE = {
  name: 'Kavin Aravind (Demo Student)',
  rollId: 'KN-2026-1042',
  grade: 'Class 8',
  curriculum: 'TN State Board (Samacheer Kalvi)',
  teachingLanguage: 'Tamil (Primary)',
  homeroomMentor: 'Karthik Veerappan',
};

export const LMS_LIVE_SCHEDULE = [
  {
    id: 'live-1',
    timeIST: '09:00 AM – 09:45 AM IST',
    subject: 'Tamil',
    topic: 'Sangam Literature — Inba Thamizh',
    teacher: 'Kavitha Balasubramanian',
    teachingLanguage: 'Tamil',
    status: 'Live Preview Ready',
  },
  {
    id: 'live-2',
    timeIST: '09:50 AM – 10:35 AM IST',
    subject: 'Mathematics',
    topic: 'Linear Equations & Coordinate Graphs',
    teacher: 'Aravindhan Sundaram',
    teachingLanguage: 'Tamil',
    status: 'Upcoming Today',
  },
  {
    id: 'live-3',
    timeIST: '10:55 AM – 11:40 AM IST',
    subject: 'Science',
    topic: 'Force, Motion & Atmospheric Pressure',
    teacher: 'Karthik Veerappan',
    teachingLanguage: 'Tamil',
    status: 'Upcoming Today',
  },
  {
    id: 'live-4',
    timeIST: '11:45 AM – 12:30 PM IST',
    subject: 'English',
    topic: 'Reading Comprehension & Active Voice',
    teacher: 'Priyadharshini Natarajan',
    teachingLanguage: 'English (Language Learning)',
    status: 'Upcoming Today',
  },
];

export const LMS_RECORDED_LESSONS = [
  {
    id: 'vid-1',
    subject: 'Science',
    chapter: 'Chapter 1: Force & Pressure',
    title: 'Understanding Atmospheric Pressure with Everyday Examples',
    teacher: 'Karthik Veerappan',
    teachingLanguage: 'Tamil',
    durationMins: 28,
    progressPct: 100,
    completed: true,
    tamilSummary: 'வளிமண்டல அழுத்தம் மற்றும் அன்றாட வாழ்வில் அதன் பயன்பாடுகள்.',
    englishTerms: ['Pascal (Pa)', 'Atmospheric Pressure', 'Force per Unit Area'],
  },
  {
    id: 'vid-2',
    subject: 'Mathematics',
    chapter: 'Chapter 1: Algebraic Expressions',
    title: 'Solving Linear Equations Step-by-Step',
    teacher: 'Aravindhan Sundaram',
    teachingLanguage: 'Tamil',
    durationMins: 32,
    progressPct: 65,
    completed: false,
    tamilSummary: 'ஒரு மாறி கொண்ட நேரியல் சமன்பாடுகளைத் தீர்க்கும் எளிய முறைகள்.',
    englishTerms: ['Linear Equation', 'Variable', 'Constant Term'],
  },
  {
    id: 'vid-3',
    subject: 'Tamil',
    chapter: 'Chapter 2: Thirukkural',
    title: 'Aram & Kalvi — Poetic Meaning and Annotation',
    teacher: 'Kavitha Balasubramanian',
    teachingLanguage: 'Tamil',
    durationMins: 24,
    progressPct: 0,
    completed: false,
    tamilSummary: 'கல்வியின் சிறப்பைக் கூறும் திருக்குறள்களின் பொருளும் நயமும்.',
    englishTerms: ['Kural Venba', 'Couplet', 'Annotation'],
  },
  {
    id: 'vid-4',
    subject: 'Computer Science',
    chapter: 'Chapter 1: Python Basics',
    title: 'Variables, Loops & Simple Decisions in Python',
    teacher: 'Karthik Veerappan',
    teachingLanguage: 'Tamil',
    durationMins: 35,
    progressPct: 40,
    completed: false,
    tamilSummary: 'பைத்தான் நிரலாக்கத்தில் மாறிகள் மற்றும் மடக்குகளைப் பயன்படுத்துதல்.',
    englishTerms: ['Variable', 'For Loop', 'Conditional'],
  },
  {
    id: 'vid-5',
    subject: 'Social Science',
    chapter: 'Chapter 1: Chola Administration',
    title: 'Kudavolai System & Maritime Trade',
    teacher: 'Kavitha Balasubramanian',
    teachingLanguage: 'Tamil',
    durationMins: 26,
    progressPct: 100,
    completed: true,
    tamilSummary: 'சோழர் கால உள்ளாட்சி அமைப்பான குடவோலை முறையின் சிறப்பு.',
    englishTerms: ['Kudavolai', 'Epigraphy', 'Local Governance'],
  },
  {
    id: 'vid-6',
    subject: 'English',
    chapter: 'Chapter 1: Functional Grammar',
    title: 'Active & Passive Voice in Academic Writing',
    teacher: 'Priyadharshini Natarajan',
    teachingLanguage: 'English (Language Learning)',
    durationMins: 22,
    progressPct: 50,
    completed: false,
    tamilSummary: 'Practice transforming active sentences to passive voice for exam clarity.',
    englishTerms: ['Subject', 'Auxiliary Verb', 'Past Participle'],
  },
];

export const LMS_CLASSROOM_PARTICIPANTS = [
  { name: 'Karthik Veerappan', role: 'Lead Educator (Tamil)', status: 'Presenting' },
  { name: 'Kavin Aravind (You)', role: 'Student', status: 'Joined (Demo)' },
  { name: 'Divya M. (Demo)', role: 'Student • Madurai', status: 'Listening' },
  { name: 'Pranav S. (Demo)', role: 'Student • Coimbatore', status: 'Hand Raised' },
  { name: 'Nithya R. (Demo)', role: 'Student • Chennai', status: 'Listening' },
];

export const LMS_MODERATED_DISCUSSION = [
  { sender: 'Karthik Veerappan (Teacher)', time: '09:12 AM IST', text: 'Welcome! Today we are exploring Pressure = Force / Area in Tamil.' },
  { sender: 'Divya M. (Demo Student)', time: '09:15 AM IST', text: 'Sir, is Pascal the same as Newton per square meter?' },
  { sender: 'Karthik Veerappan (Teacher)', time: '09:16 AM IST', text: 'Yes! 1 Pascal = 1 N/m². Great observation, Divya.' },
];

export const LMS_INITIAL_ASSIGNMENTS = [
  {
    id: 'asg-1',
    subject: 'Science',
    title: 'Force & Pressure Worksheet (5 Numerical Problems)',
    dueIST: '18 Dec 2026, 06:00 PM IST',
    status: 'Pending',
    maxMarks: 20,
    instructions: 'Solve all 5 questions using SI units (Pascal). Explanations may be written in Tamil or English.',
  },
  {
    id: 'asg-2',
    subject: 'Tamil',
    title: 'Thirukkural 5-Couplet Essay & Meaning',
    dueIST: '20 Dec 2026, 06:00 PM IST',
    status: 'Pending',
    maxMarks: 25,
    instructions: 'Write the couplet, word-for-word meaning, and moral in Tamil.',
  },
  {
    id: 'asg-3',
    subject: 'Mathematics',
    title: 'Linear Equations Graph Sheet Practice',
    dueIST: '10 Dec 2026, 06:00 PM IST',
    status: 'Graded',
    score: 19,
    maxMarks: 20,
    feedback: 'Clean plotting and accurate slope calculation. Keep it up!',
    instructions: 'Plot 3 linear equations on graph paper and attach PDF.',
  },
];

export const LMS_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    subject: 'Science',
    question: 'What is the SI unit of Pressure (அழுத்தத்தின் SI அலகு)?',
    options: ['Newton', 'Pascal', 'Joule', 'Watt'],
    correctIndex: 1,
    explanation: 'Pressure = Force / Area, so 1 N/m² is defined as 1 Pascal (Pa).',
  },
  {
    id: 'q2',
    subject: 'Mathematics',
    question: 'If 3x + 5 = 20, what is the value of x?',
    options: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanation: '3x = 20 - 5 = 15, therefore x = 15 / 3 = 5.',
  },
  {
    id: 'q3',
    subject: 'Social Science',
    question: 'Which dynasty is famous for the Kudavolai local election system in Tamil Nadu?',
    options: ['Chola Dynasty', 'Gupta Dynasty', 'Maurya Dynasty', 'Mughal Dynasty'],
    correctIndex: 0,
    explanation: 'Chola inscriptions at Uttaramerur document the Kudavolai village assembly system.',
  },
];

export const LMS_PRACTICE_TESTS = [
  { id: 'pt-1', title: 'Term II Mathematics Blueprint Practice', duration: '45 Mins', questions: 25, subject: 'Mathematics' },
  { id: 'pt-2', title: 'Science Chapter 1–3 Concept Check', duration: '30 Mins', questions: 20, subject: 'Science' },
  { id: 'pt-3', title: 'Tamil Ilakkanam & Thirukkural Drill', duration: '30 Mins', questions: 20, subject: 'Tamil' },
];

export const LMS_EXAM_SCHEDULE = [
  { date: '15 Dec 2026', timeIST: '09:30 AM – 12:00 PM IST', subject: 'Tamil Paper I', mode: 'Online Proctored (Demo)' },
  { date: '17 Dec 2026', timeIST: '09:30 AM – 12:00 PM IST', subject: 'English', mode: 'Online Proctored (Demo)' },
  { date: '19 Dec 2026', timeIST: '09:30 AM – 12:00 PM IST', subject: 'Mathematics', mode: 'Online Proctored (Demo)' },
  { date: '22 Dec 2026', timeIST: '09:30 AM – 12:00 PM IST', subject: 'Science', mode: 'Online Proctored (Demo)' },
  { date: '24 Dec 2026', timeIST: '09:30 AM – 12:00 PM IST', subject: 'Social Science', mode: 'Online Proctored (Demo)' },
];

export const LMS_ATTENDANCE_SUMMARY = {
  overallPct: 94,
  attendedDays: 112,
  totalDays: 119,
  bySubject: [
    { subject: 'Tamil', pct: 96 },
    { subject: 'English', pct: 92 },
    { subject: 'Mathematics', pct: 95 },
    { subject: 'Science', pct: 94 },
    { subject: 'Social Science', pct: 91 },
    { subject: 'Computer Science', pct: 97 },
  ],
};

export const LMS_PERFORMANCE_REPORT = [
  { subject: 'Tamil', term1: 92, term2: 95, grade: 'A1', remark: 'Excellent verse annotation and grammar clarity.' },
  { subject: 'English', term1: 86, term2: 89, grade: 'A2', remark: 'Good comprehension; continue practising passive voice.' },
  { subject: 'Mathematics', term1: 90, term2: 94, grade: 'A1', remark: 'Strong algebraic reasoning and neat graph work.' },
  { subject: 'Science', term1: 88, term2: 91, grade: 'A1', remark: 'Active participation in virtual physics demonstrations.' },
  { subject: 'Social Science', term1: 85, term2: 88, grade: 'A2', remark: 'Well-structured answers on Chola governance.' },
  { subject: 'Computer Science', term1: 94, term2: 96, grade: 'A1', remark: 'Clean Python loops and logical flowcharts.' },
];

export const LMS_INITIAL_DOUBTS = [
  {
    id: 'd-1',
    subject: 'Science',
    chapter: 'Chapter 1: Force & Pressure',
    question: 'Why does a sharp knife cut vegetables more easily than a blunt knife?',
    answer: 'Karthik Veerappan (Teacher): A sharp edge has a much smaller surface area, so the same hand force produces much higher pressure (P = F/A).',
    status: 'Answered',
  },
];

export const LMS_INITIAL_NOTIFICATIONS = [
  { id: 'n-1', title: 'Live Tamil Class Preview Ready', time: 'Today, 08:45 AM IST', read: false },
  { id: 'n-2', title: 'Science Worksheet Due on 18 Dec', time: 'Yesterday, 04:30 PM IST', read: false },
  { id: 'n-3', title: 'Half-Yearly Exam Timetable Published', time: '10 Dec 2026, 11:00 AM IST', read: true },
];

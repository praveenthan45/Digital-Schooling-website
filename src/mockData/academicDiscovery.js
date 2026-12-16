/**
 * Structured Demonstration Curriculum Data
 * Kept strictly separate from UI components for future backend/CMS integration.
 * Note: Demonstration syllabus content for platform preview; not an official board publication.
 */

export const ACADEMIC_YEARS = ['2026–27', '2027–28 (Preview)'];

export const DEMONSTRATION_NOTICE =
  'Structured demonstration syllabus for platform preview. Academic instruction is delivered in Tamil, except where language-learning requirements (such as English) call for another language.';

export const HSC_STREAMS_CONFIG = [
  {
    id: 'bio-maths',
    code: 'Group I',
    name: 'Bio-Mathematics',
    coreSubjects: ['Tamil', 'English', 'Physics', 'Chemistry', 'Biology', 'Mathematics'],
    electiveOptions: ['NEET Foundation Clinic', 'Biotechnology Seminar'],
    careerFocus: 'Medicine (NEET), Engineering (TNEA), Biotechnology & Research',
  },
  {
    id: 'comp-sci',
    code: 'Group II',
    name: 'Computer Science & Mathematics',
    coreSubjects: ['Tamil', 'English', 'Physics', 'Chemistry', 'Mathematics', 'Computer Science'],
    electiveOptions: ['Python & Data Structures Lab', 'JEE Maths Bridge'],
    careerFocus: 'Software Engineering, AI/Data Science, TNEA & JEE',
  },
  {
    id: 'commerce',
    code: 'Group III',
    name: 'Commerce, Accountancy & Business',
    coreSubjects: ['Tamil', 'English', 'Accountancy', 'Commerce', 'Economics', 'Computer Applications'],
    electiveOptions: ['CA Foundation Quantitative', 'Business Statistics'],
    careerFocus: 'Chartered Accountancy (CA), B.Com Honours, Finance & CUET',
  },
  {
    id: 'humanities',
    code: 'Group IV',
    name: 'Humanities & Social Sciences',
    coreSubjects: ['Tamil', 'English', 'History', 'Political Science', 'Economics', 'Geography'],
    electiveOptions: ['CLAT Legal Reasoning', 'Civil Services Foundation'],
    careerFocus: 'Law (CLAT), Public Policy, Journalism & Civil Services',
  },
];

export const WEEKLY_TIMETABLES = {
  foundation: [
    { day: 'Monday', morning: '09:30 AM: Tamil Uyir-Mei & Story', midday: '10:30 AM: Pre-Math Shapes', afternoon: '11:30 AM: Craft & Rhyme' },
    { day: 'Tuesday', morning: '09:30 AM: English Phonics', midday: '10:30 AM: Nature Discovery', afternoon: '11:30 AM: Motor Skills Kit' },
    { day: 'Wednesday', morning: '09:30 AM: Tamil Oral & Songs', midday: '10:30 AM: Counting & Sorting', afternoon: '11:30 AM: Art & Movement' },
    { day: 'Thursday', morning: '09:30 AM: English Picture Talk', midday: '10:30 AM: Sensory Science', afternoon: '11:30 AM: Free Play' },
    { day: 'Friday', morning: '09:30 AM: Thirukkural & Values', midday: '10:30 AM: Pattern Puzzles', afternoon: '11:30 AM: Show & Tell' },
  ],
  primary: [
    { day: 'Monday', morning: '09:00 AM: Tamil Ilakkiyam', midday: '10:45 AM: Mathematics Lab', afternoon: '01:30 PM: EVS Discovery' },
    { day: 'Tuesday', morning: '09:00 AM: English Reading', midday: '10:45 AM: Tamil Ilakkanam', afternoon: '01:30 PM: Math Workbook' },
    { day: 'Wednesday', morning: '09:00 AM: Mathematics', midday: '10:45 AM: EVS / Science', afternoon: '01:30 PM: Digital Literacy' },
    { day: 'Thursday', morning: '09:00 AM: Tamil Composition', midday: '10:45 AM: English Grammar', afternoon: '01:30 PM: Doubt Clinic' },
    { day: 'Friday', morning: '09:00 AM: Social & Culture', midday: '10:45 AM: Mental Math', afternoon: '04:00 PM: Muthamizh Club' },
  ],
  middle: [
    { day: 'Monday', morning: '09:00 AM: Tamil', midday: '10:45 AM: Mathematics (Algebra)', afternoon: '01:30 PM: Physics / Chemistry' },
    { day: 'Tuesday', morning: '09:00 AM: English', midday: '10:45 AM: Biology', afternoon: '01:30 PM: History & Civics' },
    { day: 'Wednesday', morning: '09:00 AM: Mathematics (Geometry)', midday: '10:45 AM: Computer Science (Python)', afternoon: '04:00 PM: Coding Guild' },
    { day: 'Thursday', morning: '09:00 AM: Science Virtual Lab', midday: '10:45 AM: Geography', afternoon: '01:30 PM: Doubt Clinic' },
    { day: 'Friday', morning: '09:00 AM: Tamil Ilakkanam', midday: '10:45 AM: Olympiad Problem Solving', afternoon: '04:00 PM: Tamil Mandram' },
  ],
  sslc: [
    { day: 'Monday', morning: '08:45 AM: SSLC Mathematics', midday: '10:45 AM: Physical Science', afternoon: '05:00 PM: Doubt Room' },
    { day: 'Tuesday', morning: '08:45 AM: SSLC Tamil', midday: '10:45 AM: Biological Science', afternoon: '01:30 PM: Social Science' },
    { day: 'Wednesday', morning: '08:45 AM: SSLC English', midday: '10:45 AM: Mathematics', afternoon: '01:30 PM: Virtual Practical' },
    { day: 'Thursday', morning: '08:45 AM: Science Blueprint', midday: '10:45 AM: Social History', afternoon: '05:00 PM: Doubt Room' },
    { day: 'Friday', morning: '08:45 AM: Tamil Annotation', midday: '10:45 AM: Weekly Mock Test', afternoon: '04:00 PM: Club / Wellness' },
    { day: 'Saturday', morning: '09:30 AM: Full-Syllabus Practice', midday: '11:30 AM: Paper Review', afternoon: 'Off' },
  ],
  hsc: [
    { day: 'Monday', morning: '08:30 AM: Core I (Physics / Accountancy)', midday: '10:35 AM: Core II (Maths / Commerce)', afternoon: '05:00 PM: Entrance Bridge' },
    { day: 'Tuesday', morning: '08:30 AM: Core III (Chemistry / Economics)', midday: '10:35 AM: Core IV (Bio / CS)', afternoon: '02:00 PM: Lab Record' },
    { day: 'Wednesday', morning: '08:30 AM: Tamil Part I', midday: '10:35 AM: English Part II', afternoon: '05:00 PM: Doubt Clinic' },
    { day: 'Thursday', morning: '08:30 AM: Core I & II Problem Lab', midday: '10:35 AM: Core III & IV', afternoon: '02:00 PM: Mock Evaluation' },
    { day: 'Friday', morning: '08:30 AM: HSC Blueprint Seminar', midday: '10:35 AM: Stream Practicals', afternoon: '04:00 PM: Career Mentoring' },
    { day: 'Saturday', morning: '09:00 AM: 3-Hour Board Simulation', midday: '12:30 PM: Examiner Feedback', afternoon: 'Off' },
  ],
};

export const STAGE_DETAILS = {
  foundation: {
    id: 'foundation',
    gradesList: ['LKG', 'UKG'],
    objectives: [
      'Develop joyful listening and speaking fluency in Tamil through stories, rhymes, and conversation.',
      'Build early English phonics awareness and picture-word association.',
      'Master foundational number sense (1–100), shapes, sorting, and pattern recognition.',
      'Strengthen fine motor skills and curiosity through guided doorstep craft & nature kits.',
    ],
    methodology:
      'Play-based, zero-pressure circle time delivered in warm Tamil. Short 30-minute interactive blocks keep young eyes fresh while engaging songs and tactile kits anchor learning.',
    assessments:
      'No formal written tests. Educators maintain observational portfolios, term milestone checklists, and joyful end-of-term family showcases.',
    resources: [
      { id: 'res-kg-1', title: 'LKG & UKG Tamil Uyir-Mei Activity Pack (Sample)', format: 'PDF • 2.1 MB', type: 'Worksheet' },
      { id: 'res-kg-2', title: 'Early Numeracy & Shapes Home Kit Guide', format: 'PDF • 1.4 MB', type: 'Parent Guide' },
    ],
    sampleLesson: {
      title: 'Uyir Ezhuthukkal & Number Patterns',
      tamilNote: '“அம்மா, அணில், ஆலமரம் — அன்றாடச் சொற்களின் வழியே தமிழ் உயிர் எழுத்துகளை இசையோடு கற்போம்.”',
      englishBridge: 'Recognizing vowel sounds alongside matching 1–10 concrete objects.',
    },
  },
  primary: {
    id: 'primary',
    gradesList: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
    objectives: [
      'Read, comprehend, and write confidently in Tamil and English across Term I, II, and III.',
      'Build rock-solid arithmetic fluency (operations, fractions, decimals, geometry basics).',
      'Explore Environmental Science (EVS) & Science through home observation and simple experiments.',
      'Cultivate ethical values and curiosity via Thirukkural and Indian heritage stories.',
    ],
    methodology:
      'Concept-first instruction in Tamil with visual whiteboards, followed by bilingual keyword reinforcement so students transition smoothly into higher-grade STEM.',
    assessments:
      'Continuous formative quizzes, oral reading checks, creative projects, and Term I, II, III assessments.',
    resources: [
      { id: 'res-pri-1', title: 'Classes 1–5 Term I Tamil & Math Practice Workbook (Demo)', format: 'PDF • 3.4 MB', type: 'Workbook' },
      { id: 'res-pri-2', title: 'Primary EVS Home Experiment Checklist', format: 'PDF • 1.2 MB', type: 'Lab Guide' },
    ],
    sampleLesson: {
      title: 'Class 4 Mathematics: Understanding Fractions',
      tamilNote: '“ஒரு முழுப் பொருளை சம பாகங்களாகப் பிரிக்கும்போது கிடைக்கும் பகுதியே பின்னம் (Fraction).”',
      englishBridge: 'Key Terms: Numerator (தொகுதி), Denominator (பகுதி), Equivalent Fractions.',
    },
  },
  middle: {
    id: 'middle',
    gradesList: ['Class 6', 'Class 7', 'Class 8'],
    objectives: [
      'Transition from arithmetic to Algebra, Integers, Ratio, and Euclidean Geometry.',
      'Analyze Physics, Chemistry, and Biology concepts through virtual labs and Tamil explanations.',
      'Develop computational thinking using Scratch, Python, and structured digital literacy.',
      'Strengthen Tamil Ilakkanam (grammar) and English academic paragraph writing.',
    ],
    methodology:
      'Inquiry-led Tamil lectures paired with interactive simulations, weekly coding labs, and structured evening doubt-clearing rooms.',
    assessments:
      'Unit mastery checks, Quarterly & Half-Yearly Samacheer-pattern papers, and practical project evaluations.',
    resources: [
      { id: 'res-mid-1', title: 'Classes 6–8 Bilingual Science Glossary (Tamil–English)', format: 'PDF • 2.8 MB', type: 'Glossary' },
      { id: 'res-mid-2', title: 'Middle School Python & Logic Starter Pack', format: 'PDF • 1.9 MB', type: 'Coding Guide' },
    ],
    sampleLesson: {
      title: 'Class 8 Science: Force & Pressure',
      tamilNote: '“ஒரு பரப்பளவின் மீது செயல்படும் செங்குத்து விசையே அழுத்தம் (Pressure = Force / Area).”',
      englishBridge: 'SI Unit: Pascal (N/m²). Real-world link: Wide school bag straps reduce pressure.',
    },
  },
  sslc: {
    id: 'sslc',
    gradesList: ['Class 9', 'Class 10'],
    objectives: [
      'Achieve complete conceptual mastery of Classes 9 & 10 Samacheer Kalvi syllabus ahead of schedule.',
      'Master SSLC Public Exam answer presentation, diagram labeling, and time management.',
      'Build strong quantitative and scientific readiness for Higher Secondary stream selection.',
    ],
    methodology:
      'Focused Tamil concept delivery combined with English exam-blueprint precision, virtual practicals, and 1:1 evening doubt clinics.',
    assessments:
      'Weekly chapter tests, Quarterly & Half-Yearly exams, and 5 full-syllabus SSLC mock exam cycles with line-by-line grading.',
    resources: [
      { id: 'res-sslc-1', title: 'Class 10 SSLC Blueprint & Formula Compendium (Demo)', format: 'PDF • 4.2 MB', type: 'Exam Prep' },
      { id: 'res-sslc-2', title: 'SSLC Tamil Paper I & II Annotation Guide', format: 'PDF • 2.0 MB', type: 'Language Guide' },
    ],
    sampleLesson: {
      title: 'Class 10 SSLC Mathematics: Coordinate Geometry',
      tamilNote: '“இரு புள்ளிகளுக்கு இடையேயான தொலைவு மற்றும் முக்கோணத்தின் பரப்பளவை எளிய சூத்திரம் மூலம் காணலாம்.”',
      englishBridge: 'Exam Tip: State the Distance Formula clearly before substituting coordinates.',
    },
  },
  hsc: {
    id: 'hsc',
    gradesList: ['Class 11', 'Class 12'],
    objectives: [
      'Master specialized Group I–IV Higher Secondary subjects for top Class 12 HSC scores.',
      'Bridge State Board fundamentals with NEET, JEE, TNEA, CA, and CUET problem-solving.',
      'Complete guided practical journals, case studies, and university counselling milestones.',
    ],
    methodology:
      'Deep conceptual lectures in Tamil by senior subject specialists, paired with English technical terminology and 3-hour timed exam simulations.',
    assessments:
      'Weekly topic tests, practical viva preparation, Half-Yearly evaluations, and full HSC Board mock series.',
    resources: [
      { id: 'res-hsc-1', title: 'HSC Stream Selection & Career Matrix (Bio-Maths / CS / Commerce)', format: 'PDF • 3.1 MB', type: 'Career Guide' },
      { id: 'res-hsc-2', title: 'Class 12 Physics & Maths Solved Model Set (Demo)', format: 'PDF • 4.8 MB', type: 'Model Paper' },
    ],
    sampleLesson: {
      title: 'Class 12 HSC Mathematics: Matrices & Determinants',
      tamilNote: '“ஒரு சதுர அணியின் அணிக்குணகம் (Determinant) பூஜ்ஜியம் இல்லையெனில் மட்டுமே நேர்மாறு காண முடியும்.”',
      englishBridge: 'Board Blueprint: Verify |A| ≠ 0 first to secure the opening step mark.',
    },
  },
};

export const CURRICULUM_EXPLORER_DATA = {
  subjectsByGradeGroup: {
    'LKG–UKG': ['Tamil', 'English', 'Mathematics', 'Environmental Discovery'],
    'Classes 1–5': ['Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'],
    'Classes 6–8': ['Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'],
    'Classes 9–10': ['Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'],
    'Classes 11–12': [
      'Tamil',
      'English',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'Computer Science',
      'Accountancy',
      'Commerce',
      'Economics',
      'History',
    ],
  },
  chaptersCatalog: [
    {
      id: 'tam-1',
      subject: 'Tamil',
      gradeBand: 'Classes 6–8',
      unitTitle: 'Unit 1: Muthamizh & Sangam Literature',
      chapters: [
        {
          id: 'tam-1-1',
          title: 'Chapter 1: Inba Thamizh & Mozhi Valam',
          duration: '4 Live Sessions (IST)',
          tamilConcept: 'தமிழ் மொழியின் இனிமை, சொல்வளம் மற்றும் இலக்கிய மரபுகளைப் புரிந்துகொள்ளுதல்.',
          englishTerms: ['Classical Literature', 'Poetic Meter', 'Etymology'],
          outcomes: ['Recite classical verses with proper pronunciation', 'Identify root words and synonyms'],
        },
        {
          id: 'tam-1-2',
          title: 'Chapter 2: Thirukkural — Aram & Kalvi',
          duration: '3 Live Sessions (IST)',
          tamilConcept: 'கல்வியின் சிறப்பையும் அறநெறியையும் திருக்குறள் வழியே வாழ்வியலோடு இணைத்தல்.',
          englishTerms: ['Couplet Structure', 'Ethical Reasoning', 'Annotation'],
          outcomes: ['Explain five couplets in own words', 'Write structured 2-mark explanations'],
        },
      ],
    },
    {
      id: 'eng-1',
      subject: 'English',
      gradeBand: 'All Classes',
      unitTitle: 'Unit 1: Reading Fluency & Functional Grammar',
      chapters: [
        {
          id: 'eng-1-1',
          title: 'Chapter 1: Prose Comprehension & Vocabulary',
          duration: '4 Live Sessions (IST)',
          tamilConcept: 'English reading passage-களைப் புரிந்துகொண்டு சுயமாகப் பதில் எழுதும் பயிற்சி (Language-learning session in English).',
          englishTerms: ['Inference', 'Contextual Vocabulary', 'Paragraph Unity'],
          outcomes: ['Summarize passages concisely', 'Use active and passive voice accurately'],
        },
        {
          id: 'eng-1-2',
          title: 'Chapter 2: Formal Letters & Précis Writing',
          duration: '3 Live Sessions (IST)',
          tamilConcept: 'Structured English composition for school and public examinations.',
          englishTerms: ['Salutation', 'Conciseness', 'Formal Tone'],
          outcomes: ['Draft clear formal letters', 'Condense passages to one-third length'],
        },
      ],
    },
    {
      id: 'mat-1',
      subject: 'Mathematics',
      gradeBand: 'Classes 6–10',
      unitTitle: 'Unit 1: Number Systems & Algebraic Thinking',
      chapters: [
        {
          id: 'mat-1-1',
          title: 'Chapter 1: Fractions, Decimals & Ratios',
          duration: '5 Live Sessions (IST)',
          tamilConcept: 'பின்னங்கள் மற்றும் விகிதங்களை அன்றாட வாழ்க்கை உதாரணங்களுடன் கற்றல்.',
          englishTerms: ['Numerator', 'Denominator', 'Direct Proportion'],
          outcomes: ['Solve multi-step ratio word problems', 'Convert between fractions, decimals, and percentages'],
        },
        {
          id: 'mat-1-2',
          title: 'Chapter 2: Linear Equations & Coordinate Graphs',
          duration: '5 Live Sessions (IST)',
          tamilConcept: 'சமன்பாடுகளைத் தீர்ப்பதும் வரைபடத்தில் புள்ளிகளைக் குறிப்பதும்.',
          englishTerms: ['Variable', 'Slope', 'Cartesian Plane'],
          outcomes: ['Plot linear equations on graph sheets', 'Verify solutions algebraically'],
        },
      ],
    },
    {
      id: 'sci-1',
      subject: 'Science',
      gradeBand: 'Classes 6–10',
      unitTitle: 'Unit 1: Matter, Force & Living Systems',
      chapters: [
        {
          id: 'sci-1-1',
          title: 'Chapter 1: Force, Motion & Pressure',
          duration: '4 Live Sessions (IST)',
          tamilConcept: 'விசை, இயக்கம் மற்றும் அழுத்தத்தின் அடிப்படை விதிகளை மெய்நிகர் ஆய்வகம் மூலம் பார்த்தல்.',
          englishTerms: ['Newton’s Laws', 'Pascal', 'Atmospheric Pressure'],
          outcomes: ['Calculate pressure from force and area', 'Explain everyday applications of friction'],
        },
        {
          id: 'sci-1-2',
          title: 'Chapter 2: Cell Structure & Plant Physiology',
          duration: '4 Live Sessions (IST)',
          tamilConcept: 'தாவர மற்றும் விலங்கு செல்களின் அமைப்பையும் ஒளிச்சேர்க்கையையும் விளக்குதல்.',
          englishTerms: ['Chloroplast', 'Mitochondria', 'Photosynthesis'],
          outcomes: ['Label plant and animal cell organelles', 'Describe factors affecting photosynthesis'],
        },
      ],
    },
    {
      id: 'soc-1',
      subject: 'Social Science',
      gradeBand: 'Classes 6–10',
      unitTitle: 'Unit 1: South Indian Heritage & Indian Civics',
      chapters: [
        {
          id: 'soc-1-1',
          title: 'Chapter 1: Sangam Age & Chola Administration',
          duration: '4 Live Sessions (IST)',
          tamilConcept: 'சங்க கால இலக்கியச் சான்றுகள் மற்றும் சோழர்களின் உள்ளாட்சி (குடவோலை முறை) சிறப்பு.',
          englishTerms: ['Kudavolai System', 'Epigraphy', 'Maritime Trade'],
          outcomes: ['Analyze inscriptions as historical sources', 'Trace Chola local self-governance'],
        },
        {
          id: 'soc-1-2',
          title: 'Chapter 2: Indian Constitution & Local Governance',
          duration: '3 Live Sessions (IST)',
          tamilConcept: 'அடிப்படை உரிமைகள், கடமைகள் மற்றும் பஞ்சாயத்து ராஜ் அமைப்பு.',
          englishTerms: ['Fundamental Rights', 'Panchayati Raj', 'Federalism'],
          outcomes: ['Distinguish state and union responsibilities', 'Understand citizen rights and duties'],
        },
      ],
    },
    {
      id: 'cs-1',
      subject: 'Computer Science',
      gradeBand: 'Classes 6–12',
      unitTitle: 'Unit 1: Algorithmic Logic & Python Programming',
      chapters: [
        {
          id: 'cs-1-1',
          title: 'Chapter 1: Problem Solving, Flowcharts & Variables',
          duration: '4 Live Sessions (IST)',
          tamilConcept: 'கணினி நிரலாக்கத்தின் அடிப்படை தர்க்கம் மற்றும் பைத்தான் (Python) மாறிகள்.',
          englishTerms: ['Algorithm', 'Flowchart', 'Data Types'],
          outcomes: ['Design flowcharts for simple decisions', 'Write clean Python input/output scripts'],
        },
        {
          id: 'cs-1-2',
          title: 'Chapter 2: Loops, Functions & Data Structures',
          duration: '5 Live Sessions (IST)',
          tamilConcept: 'மடக்குகள் (Loops) மற்றும் செயற்கூறுகளைப் பயன்படுத்திச் சிக்கல்களைத் தீர்த்தல்.',
          englishTerms: ['Iteration', 'Function Scope', 'Lists & Dictionaries'],
          outcomes: ['Debug iterative Python programs', 'Organize tabular data using lists'],
        },
      ],
    },
  ],
};

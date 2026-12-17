export const GRADE_BANDS = [
  {
    id: 'foundation',
    title: 'Foundation Stage',
    grades: 'LKG & UKG',
    ageRange: '3.5 – 5.5 Years',
    teachingLanguage: 'Tamil (Primary) + Conversational English',
    board: 'TN SCERT Early Childhood Framework',
    annualFeeINR: 14000,
    istHours: '09:30 AM – 12:15 PM IST',
    summary:
      'Joyful, story-driven early learning in Tamil with phonics, number sense, rhymes, motor-skill kits delivered to your doorstep, and short interactive live circles.',
    highlights: [
      'Small 1:12 live circles with warm, Tamil-speaking early educators',
      'Physical activity & craft box shipped across South India',
      'Zero rote memorization — play, song, and visual storytelling',
    ],
    subjects: ['Tamil Oral & Uyir-Mei', 'English Phonics', 'Pre-Math & Shapes', 'Environmental Discovery', 'Art, Music & Movement'],
  },
  {
    id: 'primary',
    title: 'Primary School',
    grades: 'Classes 1 – 5',
    ageRange: '6 – 10 Years',
    teachingLanguage: 'Tamil (Primary) + English',
    board: 'TN State Board (Samacheer Kalvi)',
    annualFeeINR: 18000,
    istHours: '09:00 AM – 01:30 PM IST',
    summary:
      'Strong conceptual foundations in Tamil, English, Mathematics, and EVS following Term I, II, and III Samacheer Kalvi textbooks with interactive digital labs.',
    highlights: [
      'Daily live Tamil & Math concept classes in IST morning blocks',
      'Term-wise digital workbooks & formative assessments',
      'Weekly reading clubs for fluent Tamil and English comprehension',
    ],
    subjects: ['Tamil (Ilakkiyam & Ilakkanam)', 'English', 'Mathematics', 'Environmental Science (EVS) / Science', 'Social Science', 'Computer Basics'],
  },
  {
    id: 'middle',
    title: 'Middle School',
    grades: 'Classes 6 – 8',
    ageRange: '11 – 13 Years',
    teachingLanguage: 'Tamil (Primary) + Bilingual STEM Terms',
    board: 'TN State Board (Samacheer Kalvi)',
    annualFeeINR: 22000,
    istHours: '09:00 AM – 02:45 PM IST',
    summary:
      'Structured transition into deeper Science, Algebra, Geometry, History, and Coding—explained clearly in Tamil while building bilingual English academic fluency.',
    highlights: [
      'Virtual Science & Math simulations aligned to Samacheer Kalvi units',
      'Quarterly & Half-Yearly mock evaluations with teacher feedback',
      'Introduction to Python, Logic & National Olympiad readiness',
    ],
    subjects: ['Tamil', 'English', 'Mathematics', 'Science (Physics, Chemistry, Biology)', 'Social Science', 'Coding & Digital Literacy'],
  },
  {
    id: 'sslc',
    title: 'High School (SSLC)',
    grades: 'Classes 9 – 10',
    ageRange: '14 – 15 Years',
    teachingLanguage: 'Tamil (Primary) + English Exam Terminology',
    board: 'TN State Board (SSLC Public Exam)',
    annualFeeINR: 26000,
    istHours: '08:45 AM – 03:30 PM IST',
    summary:
      'Focused preparation for the Class 10 Tamil Nadu SSLC Public Examination with blueprint-based test series, practical demonstrations, and 1:1 doubt clinics.',
    highlights: [
      'Complete Class 10 SSLC syllabus mastery by December',
      '5 full-syllabus Public Exam mock cycles with paper evaluation',
      'Dedicated evening doubt-clearing rooms (05:00 PM – 06:30 PM IST)',
    ],
    subjects: ['Tamil', 'English', 'Mathematics', 'Science (Theory + Virtual Practicals)', 'Social Science'],
  },
  {
    id: 'hsc',
    title: 'Higher Secondary (HSC)',
    grades: 'Classes 11 – 12',
    ageRange: '16 – 17 Years',
    teachingLanguage: 'Tamil (Concept Delivery) + English Academic Prep',
    board: 'TN State Board (HSC Public Exam)',
    annualFeeINR: 32000,
    istHours: '08:30 AM – 04:00 PM IST',
    summary:
      'Specialized Class 11 & 12 HSC streams designed for top State Board scores alongside integrated NEET, JEE, and CUET/CA foundation mentoring.',
    highlights: [
      '4 specialized HSC groups: Bio-Maths, Computer Science, Commerce, Humanities',
      'Live lab demonstrations, solved past-year board papers & 1:1 mentor check-ins',
      'Integrated career & Tamil Nadu engineering/medical counselling guidance',
    ],
    streams: [
      { name: 'Group I: Bio-Maths', subjects: 'Tamil, English, Physics, Chemistry, Biology, Mathematics' },
      { name: 'Group II: Computer Science', subjects: 'Tamil, English, Physics, Chemistry, Mathematics, Computer Science' },
      { name: 'Group III: Commerce & Accountancy', subjects: 'Tamil, English, Accountancy, Commerce, Economics, Computer Applications' },
      { name: 'Group IV: Humanities & Arts', subjects: 'Tamil, English, History, Political Science, Economics, Geography' },
    ],
    subjects: ['Tamil', 'English', 'Stream Core Subjects (4)', 'Competitive Exam Bridge'],
  },
];

export const SAMPLE_IST_TIMETABLE = [
  { time: '09:00 AM – 09:45 AM IST', activity: 'Morning Assembly & Tamil Ilakkiyam / Language Live', type: 'Live Class' },
  { time: '09:45 AM – 10:30 AM IST', activity: 'Mathematics Concept Lab (Interactive Whiteboard)', type: 'Live Class' },
  { time: '10:30 AM – 10:50 AM IST', activity: 'Short Screen-Break & Hydration', type: 'Break' },
  { time: '10:50 AM – 11:35 AM IST', activity: 'Science / EVS Inquiry & Virtual Experiment', type: 'Live Class' },
  { time: '11:45 AM – 12:30 PM IST', activity: 'English Communication & Reading Fluency', type: 'Live Class' },
  { time: '12:30 PM – 01:30 PM IST', activity: 'Lunch Break', type: 'Break' },
  { time: '01:30 PM – 02:30 PM IST', activity: 'Self-Paced Samacheer Kalvi Practice & Teacher Doubt Room', type: 'Guided Practice' },
  { time: '03:30 PM – 04:30 PM IST', activity: 'Optional Clubs: Tamil Mandram, Coding, or Carnatic Music', type: 'Student Life' },
];

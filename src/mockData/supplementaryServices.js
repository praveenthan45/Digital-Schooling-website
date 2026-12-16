/**
 * Comprehensive Supplementary Educational Services Catalog (21 Modules)
 * Adapted for South Indian students & parents (English UI, Tamil-first context).
 * Moderated, child-safe architecture with zero unmoderated student messaging.
 */

export const SERVICE_CATEGORIES = [
  'All',
  'Academic Support',
  'STEM & Clubs',
  'Arts & Culture',
  'Career & Scholarships',
  'Wellness & Safety',
  'Flexible & Summer',
];

export const SUPPLEMENTARY_SERVICES = [
  {
    id: 'one-to-one-tutoring',
    category: 'Academic Support',
    title: 'One-to-One Tutoring',
    tagline: 'Personalized Tamil & STEM sessions matched to your child’s pace.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil (Primary) / English',
    scheduleIST: 'Flexible Evening & Weekend IST Slots',
    feeNoteINR: 'From ₹1,800/month (4 sessions)',
    summary:
      'Dedicated 1-on-1 live tutoring in Tamil, Mathematics, Physics, Chemistry, Biology, or English Grammar aligned with Samacheer Kalvi chapters.',
    highlights: [
      'Diagnostic skill-gap check in Session 1',
      'Custom practice worksheets in Tamil & English',
      'Weekly progress note shared with parents',
    ],
  },
  {
    id: 'doubt-clearing-sessions',
    category: 'Academic Support',
    title: 'Doubt-Clearing Sessions',
    tagline: 'Daily afternoon and evening IST clinics so no question goes unanswered.',
    grades: 'Classes 4 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Mon–Sat, 05:00 PM – 06:30 PM IST',
    feeNoteINR: 'Included in Full-Time / ₹900/month Add-on',
    summary:
      'Small-group subject clinics where students bring homework problems, textbook exercises, or board exam questions for step-by-step resolution.',
    highlights: [
      'Separate rooms for Maths, Science & Tamil Grammar',
      'Moderated queue system for calm turn-taking',
      'Annotated solution snapshots saved to student portal',
    ],
  },
  {
    id: 'personalized-learning',
    category: 'Academic Support',
    title: 'Personalized Learning',
    tagline: 'Adaptive chapter pacing and custom mastery paths.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil (Primary)',
    scheduleIST: 'Self-Paced + Bi-weekly Mentor Sync (IST)',
    feeNoteINR: 'Integrated Academic Feature',
    summary:
      'Diagnostic assessments identify strengths and foundational gaps, tailoring afternoon Samacheer Kalvi practice sets to each learner.',
    highlights: [
      'Unit-level mastery tracker for parents',
      'Remedial Tamil concept capsules where needed',
      'Project choice across posters, models, or code',
    ],
  },
  {
    id: 'special-learning-support',
    category: 'Academic Support',
    title: 'Special Learning Support (SEN)',
    tagline: 'Compassionate, individualized accommodations at home comfort.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Scheduled IST Resource Slots',
    feeNoteINR: 'From ₹2,200/month',
    summary:
      'Individualized Education Plans (IEPs) for learners with dyslexia, ADHD, or sensory needs—featuring multi-sensory reading aids and low-stimulation classrooms.',
    highlights: [
      'Trained special educators fluent in Tamil',
      'Extended assessment time & visual organizers',
      'Guidance on TN State Board exam accommodations',
    ],
  },
  {
    id: 'advanced-learner-programs',
    category: 'Academic Support',
    title: 'Advanced Learner Programs',
    tagline: 'Honours enrichment and competitive foundation tracks.',
    grades: 'Classes 6 – 12',
    teachingLanguage: 'Tamil & English STEM Terms',
    scheduleIST: 'Sat, 04:00 PM – 06:00 PM IST',
    feeNoteINR: 'From ₹2,400/month',
    summary:
      'Deep problem-solving cohorts for motivated learners targeting State Board centum scores alongside NEET, JEE, and Olympiad excellence.',
    highlights: [
      'Non-routine Mathematics & Physics seminars',
      'Samacheer Kalvi to NCERT conceptual bridge',
      'Timed MCQ analytics and mentor feedback',
    ],
  },
  {
    id: 'stem-activities',
    category: 'STEM & Clubs',
    title: 'STEM Activities & Science Exhibitions',
    tagline: 'Hands-on home experiments and virtual science fairs.',
    grades: 'Classes 1 – 12',
    teachingLanguage: 'Tamil (Primary)',
    scheduleIST: 'Thursdays, 04:15 PM – 05:15 PM IST',
    feeNoteINR: 'Included / ₹1,000 per Term Kit',
    summary:
      'Explore physics, chemistry, and environmental science through safe household experiments, virtual labs, and our annual South India Science Exhibition.',
    highlights: [
      'Step-by-step Tamil experiment demonstrations',
      'Environmental & biodiversity projects in Tamil Nadu',
      'Jury-reviewed virtual science exhibition',
    ],
  },
  {
    id: 'coding-technology-clubs',
    category: 'STEM & Clubs',
    title: 'Coding and Technology Clubs',
    tagline: 'From Scratch logic to Python, Web & AI literacy.',
    grades: 'Classes 4 – 12',
    teachingLanguage: 'Tamil & English Technical Terms',
    scheduleIST: 'Wednesdays, 04:00 PM – 05:15 PM IST',
    feeNoteINR: 'Included in Full-Time / ₹1,200/term',
    summary:
      'Faculty-mentored maker guild where students build games, Python utilities, and responsive web pages with industry engineers.',
    highlights: [
      'Age-graded tracks: Scratch (4–5), Python (6–9), Web/Data (10–12)',
      'Zero unmoderated chat; collaborative showcase only',
      'Annual student coding sprint',
    ],
  },
  {
    id: 'arts-cultural-activities',
    category: 'Arts & Culture',
    title: 'Arts, Tamil Literature & Cultural Activities',
    tagline: 'Celebrating Muthamizh, Carnatic music, and classical arts.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil',
    scheduleIST: 'Fridays & Saturdays (IST)',
    feeNoteINR: 'Included in School Community',
    summary:
      'Tamil Literature Club (Muthamizh Mandram), Thirukkural recitation, Carnatic vocal basics, sketching, and South Indian cultural celebrations.',
    highlights: [
      'Weekly Pattimandram (Tamil debate) & poetry circles',
      'Pongal Muthamizh Vizha & Navaratri showcases',
      'Communication skills & stage confidence workshops',
    ],
  },
  {
    id: 'student-competitions',
    category: 'STEM & Clubs',
    title: 'Student Competitions & Olympiads',
    tagline: 'Mathematics competitions, Tamil elocution, and STEM contests.',
    grades: 'Classes 1 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Monthly Weekend IST Rounds',
    feeNoteINR: 'Free for Enrolled Students',
    summary:
      'Structured preparation and inter-house contests in Mathematics, Science, Tamil essay/debate, and National Olympiad readiness.',
    highlights: [
      'South India Mathematics Challenge',
      'Thirukkural & Tamil Elocution Championship',
      'Digital certificates for all finalists',
    ],
  },
  {
    id: 'virtual-school-events',
    category: 'Arts & Culture',
    title: 'Virtual School Events',
    tagline: 'Assemblies, cultural festivals, and graduation days.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Monthly Calendar Events (IST)',
    feeNoteINR: 'Open to Families',
    summary:
      'Interactive school-wide celebrations including Pongal Vizha, National Science Day Expo, Independence Day Showcase, and Annual Awards.',
    highlights: [
      'Faculty-hosted safe live broadcasts',
      'Student cultural & science project spotlights',
      'Family participation from any PIN code',
    ],
  },
  {
    id: 'workshops-webinars',
    category: 'Career & Scholarships',
    title: 'Workshops and Webinars',
    tagline: 'Expert-led IST sessions on study skills, parenting, and careers.',
    grades: 'Parents & Classes 6–12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Saturdays, 11:00 AM & 05:00 PM IST',
    feeNoteINR: 'Free Registration',
    summary:
      'Live interactive workshops covering exam stress management, communication skills, Tamil-first STEM pedagogy, and HSC stream planning.',
    highlights: [
      'Live Q&A with senior educators',
      'Recorded archive for registered families',
      'Bilingual English & Tamil takeaways',
    ],
  },
  {
    id: 'career-exploration',
    category: 'Career & Scholarships',
    title: 'Career Exploration',
    tagline: 'Discover Indian & global career pathways early.',
    grades: 'Classes 8 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Bi-weekly IST Seminars',
    feeNoteINR: 'Included for Classes 8–12',
    summary:
      'Aptitude discovery and guest talks with South Indian engineers, doctors, chartered accountants, lawyers, designers, and civil servants.',
    highlights: [
      'Interest & strength mapping workshops',
      'Understanding HSC Group I–IV implications',
      'Real-world career Q&A sessions',
    ],
  },
  {
    id: 'college-admission-guidance',
    category: 'Career & Scholarships',
    title: 'College Admission Guidance',
    tagline: 'Roadmaps for TNEA, NEET, JEE, CUET, CLAT & CA.',
    grades: 'Classes 10 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: '1-on-1 IST Family Sessions',
    feeNoteINR: 'From ₹1,200/counselling cycle',
    summary:
      'Dedicated guidance for Tamil Nadu Engineering Admissions (TNEA), Medical (NEET), Central Universities (CUET), Law (CLAT), and Commerce pathways.',
    highlights: [
      'Application timeline & cutoff literacy',
      'Statement of purpose & interview prep',
      'Parent + student joint counselling in Tamil or English',
    ],
  },
  {
    id: 'scholarship-resources',
    category: 'Career & Scholarships',
    title: 'Scholarship Resources',
    tagline: 'Merit, rural scholar & national scholarship guidance.',
    grades: 'Classes 5 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Term-Wise Information Desks (IST)',
    feeNoteINR: 'Free Advisory Resource',
    summary:
      'Information hub covering internal merit-cum-means concessions, sibling discounts, NMMS, Tamil Nadu state schemes, and national scholarship portals.',
    highlights: [
      'Up to 50% school merit-cum-means fee support',
      '10% sibling tuition concession',
      'Guidance on NMMS & state scholarship timelines',
    ],
  },
  {
    id: 'life-skills-education',
    category: 'Wellness & Safety',
    title: 'Life Skills & Communication Programs',
    tagline: 'Financial literacy, public speaking, empathy & leadership.',
    grades: 'Classes 1 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Bi-weekly Homeroom Modules (IST)',
    feeNoteINR: 'Included in Curriculum',
    summary:
      'Practical life skills including communication skills in Tamil and English, digital citizenship, teamwork, time management, and basic financial literacy.',
    highlights: [
      'Structured communication & presentation drills',
      'Age-appropriate INR budgeting & saving concepts',
      'Leadership via Student Council & House duties',
    ],
  },
  {
    id: 'parent-learning-partner',
    category: 'Wellness & Safety',
    title: 'Parent Learning Partner Resources',
    tagline: 'Simple daily checklists & bilingual guides for families.',
    grades: 'Parents of LKG – Class 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: '24/7 Portal + Evening PTM (IST)',
    feeNoteINR: 'Included for All Families',
    summary:
      'Empowering parents with 15-minute daily routine checklists, Term I–III progress dashboards, and evening IST mentor check-ins.',
    highlights: [
      'Zero teaching burden on working parents',
      'Tamil & English parent orientation videos',
      'Direct mentor scheduling',
    ],
  },
  {
    id: 'student-wellness-safety',
    category: 'Wellness & Safety',
    title: 'Student Wellness and Safety',
    tagline: 'Child-safe digital rooms, ergonomics & exam calm.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Built into Daily IST Routine',
    feeNoteINR: 'Core School Standard',
    summary:
      'Verified educator backgrounds, password-protected classrooms, 20-20-20 eye-care breaks, and counsellor-led exam wellness check-ins.',
    highlights: [
      'Mandatory screen-off intervals every morning',
      'No public exposure of student identities or profiles',
      'Dedicated student wellness counsellor',
    ],
  },
  {
    id: 'bullying-prevention',
    category: 'Wellness & Safety',
    title: 'Bullying Prevention & Cyber Respect',
    tagline: 'Zero-tolerance cyber-safety and moderated peer spaces.',
    grades: 'Classes 1 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Term Workshops + Continuous Moderation',
    feeNoteINR: 'Core School Standard',
    summary:
      'Strict moderation of all classroom chats, zero unmoderated private student DMs, and term workshops on kindness and digital respect.',
    highlights: [
      'Teacher-moderated discussion channels only',
      'Confidential parent/student reporting desk',
      'Digital empathy & netiquette curriculum',
    ],
  },
  {
    id: 'homeschooling-support',
    category: 'Flexible & Summer',
    title: 'Homeschooling Support',
    tagline: 'Structured Samacheer Kalvi pacing for homeschooling families.',
    grades: 'LKG – Class 10',
    teachingLanguage: 'Tamil (Primary) / English',
    scheduleIST: 'Self-Paced + Weekly Mentor Check-In',
    feeNoteINR: 'From ₹16,000/year (Resource Track)',
    summary:
      'Ideal for families who prefer parent-led pacing while retaining access to recorded Tamil lectures, Samacheer Kalvi workbooks, and term assessments.',
    highlights: [
      'Complete digital lesson vault & printed books',
      'Quarterly assessment & feedback from certified teachers',
      'Optional afternoon club participation',
    ],
  },
  {
    id: 'supplemental-academic-courses',
    category: 'Flexible & Summer',
    title: 'Supplemental Academic Courses',
    tagline: 'Single-subject mastery alongside your existing school.',
    grades: 'Classes 1 – 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Evening & Weekend IST Batches',
    feeNoteINR: 'From ₹1,500/month per subject',
    summary:
      'Enroll in standalone Tamil Fluency, Mathematics Mastery, SSLC/HSC Science, or Python Coding without changing your primary school.',
    highlights: [
      'Evening 05:30 PM – 07:30 PM IST batches',
      'Aligned to TN State Board & national concepts',
      'Term completion certificate',
    ],
  },
  {
    id: 'summer-learning-programs',
    category: 'Flexible & Summer',
    title: 'Summer Learning Programs',
    tagline: '4-week April–May camps in Tamil Arts, Coding & Math Bridge.',
    grades: 'LKG – Class 12',
    teachingLanguage: 'Tamil & English',
    scheduleIST: 'Apr–May, 10:00 AM – 12:00 PM IST',
    feeNoteINR: 'From ₹2,500 per 4-week camp',
    summary:
      'Engaging summer camps keeping young minds active with Tamil storytelling, Vedic & Olympiad Math, Scratch/Python, and next-grade readiness.',
    highlights: [
      'Zero homework stress — pure project & skill fun',
      'Bridge camps for Class 9 -> 10 and 10 -> 11',
      'Final showcase for parents',
    ],
  },
];

export const ECOSYSTEM_EVENTS_CALENDAR = [
  {
    id: 'ev-1',
    date: '19 Dec 2026',
    timeIST: '11:00 AM – 12:00 PM IST',
    type: 'Webinar',
    title: 'Parent Workshop: Supporting Tamil-First STEM Learning at Home',
    audience: 'Parents (LKG – Class 8)',
  },
  {
    id: 'ev-2',
    date: '26 Dec 2026',
    timeIST: '04:00 PM – 05:30 PM IST',
    type: 'Competition',
    title: 'South India Mathematics & Logic Challenge (Practice Round)',
    audience: 'Classes 4 – 10',
  },
  {
    id: 'ev-3',
    date: '14 Jan 2027',
    timeIST: '10:00 AM – 12:30 PM IST',
    type: 'Virtual Event',
    title: 'Pongal Muthamizh Vizha & Thirukkural Elocution Fest',
    audience: 'All Students & Families',
  },
  {
    id: 'ev-4',
    date: '28 Feb 2027',
    timeIST: '11:00 AM – 01:30 PM IST',
    type: 'Science Exhibition',
    title: 'National Science Day Virtual Exhibition & Innovation Fair',
    audience: 'Classes 1 – 12',
  },
];

export const INDIAN_SCHOLARSHIP_RESOURCES = [
  {
    name: 'KalviNet Merit-Cum-Means Concession (Demo)',
    eligibility: 'Students from rural & semi-urban Tamil Nadu districts',
    benefit: 'Up to 50% annual tuition fee waiver',
  },
  {
    name: 'Sibling Tuition Concession',
    eligibility: 'Second and subsequent children enrolled from the same family',
    benefit: '10% annual tuition concession',
  },
  {
    name: 'NMMS (National Means-cum-Merit Scholarship) Prep',
    eligibility: 'Class 8 State Board students',
    benefit: 'Guided Mental Ability (MAT) & Scholastic (SAT) preparation clinics',
  },
];

export const SECTION_PAGES = {
  // ABOUT US SUBPAGES
  'about-mission': {
    breadcrumbs: [{ label: 'About Us', path: '/about' }, { label: 'Our Mission' }],
    eyebrow: 'About Us • Mission & Values',
    title: 'Making Tamil-First, Rigorous Schooling Accessible Across South India',
    subtitle:
      'Our mission is to remove geographic and commute barriers so every student from LKG to Class 12 can learn complex concepts in Tamil while preparing confidently for Tamil Nadu Board and national milestones.',
    highlights: [
      { title: 'Mother-Tongue Clarity', desc: 'Teaching concepts in natural Tamil accelerates comprehension and curiosity.' },
      { title: 'Bilingual Readiness', desc: 'English academic terminology is woven in seamlessly for higher education.' },
      { title: 'Equitable Reach', desc: 'Students in tier-2/3 towns and rural districts receive the same expert faculty as Chennai.' },
    ],
    sections: [
      {
        heading: 'Core Educational Principles',
        summary: 'Every decision—from class size to IST break intervals—serves student wellbeing.',
        paragraphs: [
          'Across Tamil Nadu and South India, millions of bright learners lose valuable energy every week to long bus commutes, overcrowded classrooms, or uneven subject instruction outside major metro hubs. Our mission is to deliver calm, structured, live schooling directly into the home—taught naturally in Tamil while introducing standard English scientific and mathematical terminology so students transition effortlessly into higher education.',
          'Rather than rushing through chapters for rote memorization, our educators pace every lesson around conceptual mastery, interactive questioning, and regular formative feedback. Families in Chennai, Madurai, Coimbatore, Tiruchirappalli, Tirunelveli, and rural districts receive the exact same faculty quality, predictable IST schedules, and transparent INR tuition.',
        ],
        items: [
          { title: 'Zero Rote Memorization', desc: 'Interactive Tamil explanations replace passive textbook mugging.' },
          { title: 'Structured Daily Rhythm', desc: 'Predictable morning IST live sessions leave afternoons for rest and play.' },
          { title: 'Transparent INR Pricing', desc: 'No hidden capitation fees, transport charges, or sudden mid-year levies.' },
          { title: 'Parent Partnership', desc: 'Clear weekly summaries keep families informed without overwhelming them.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'About the School', path: '/about', desc: 'Overview of our South India footprint' },
      { label: 'Meet Our Teachers', path: '/about/teachers', desc: 'TN TET & B.Ed. certified faculty' },
      { label: 'Student Safety', path: '/about/student-safety', desc: 'Digital safety & moderation standards' },
    ],
  },

  'about-why-choose-us': {
    breadcrumbs: [{ label: 'About Us', path: '/about' }, { label: 'Why Choose Us' }],
    eyebrow: 'About Us • The KalviNet Difference',
    title: 'Why South Indian Families Choose Digital Schooling With Us',
    subtitle:
      'Compare the daily reality of two-hour traffic commutes and crowded classrooms against calm, focused, Tamil-first live learning from home.',
    highlights: [
      { title: 'Save 2+ Hours Daily', desc: 'Eliminate early-morning school bus fatigue and monsoon travel disruptions.' },
      { title: 'Small Live Cohorts', desc: 'Teachers know every student by name and check understanding live.' },
      { title: 'Recorded Revision Vault', desc: 'Revisit any Tamil Nadu Samacheer Kalvi lecture before quarterly or board exams.' },
    ],
    sections: [
      {
        heading: 'Built Around Indian Family Life',
        summary: 'Designed specifically for Tamil Nadu and South Indian academic realities.',
        paragraphs: [
          'Traditional schooling often forces families to build their entire day around early-morning traffic, monsoon disruptions, and heavy school bags—leaving students exhausted before evening revision even begins. Digital schooling with KalviNet Academy reclaims over two hours every day, allowing learners to attend focused morning live sessions in Tamil and still have unhurried afternoons for rest, family, and extracurricular pursuits.',
          'Every cohort is intentionally sized so teachers know each student by name, verify notebook work during class, and follow up through weekly parent progress summaries. Recorded lesson vaults, Samacheer Kalvi term blueprints, and low-bandwidth 4G compatibility ensure uninterrupted continuity throughout the academic year.',
        ],
        items: [
          { title: 'Samacheer Kalvi Blueprints', desc: 'Quarterly, Half-Yearly, SSLC & HSC mock tests graded line-by-line.' },
          { title: 'Affordable INR Plans', desc: 'Starting at ₹24,000/year with term-wise installments and sibling concessions.' },
          { title: 'Low-Bandwidth Mode', desc: 'Smooth video & whiteboard audio even on a 4G mobile hotspot.' },
          { title: 'Tamil & English Support', desc: 'Admissions, PTM, and technical helpdesk available in both languages.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Compare Academic Stages', path: '/programs', desc: 'LKG to Class 12 overview' },
      { label: 'INR Fees & Scholarships', path: '/admissions/fees', desc: 'Detailed fee schedule' },
      { label: 'Enroll Now', path: '/enroll', desc: 'Create a parent account to begin' },
    ],
  },

  'about-student-safety': {
    breadcrumbs: [{ label: 'About Us', path: '/about' }, { label: 'Student Safety' }],
    eyebrow: 'About Us • Child Safety & Digital Wellbeing',
    title: 'A Safe, Moderated & Healthy Digital Learning Environment',
    subtitle:
      'Child safety and screen-time balance are engineered into every classroom session, chat channel, and parent portal interaction.',
    highlights: [
      { title: 'Verified Live Rooms', desc: 'Only enrolled students and verified faculty can enter password-protected IST classes.' },
      { title: '20-20-20 Eye-Care Breaks', desc: 'Mandatory screen-off intervals built into every morning timetable.' },
      { title: 'Zero Unmoderated DMs', desc: 'Student peer chat is strictly moderated during club and classroom hours.' },
    ],
    sections: [
      {
        heading: 'Safeguards & Data Privacy',
        summary: 'Aligned with Indian child-safety best practices and DPDP-ready privacy hygiene.',
        paragraphs: [
          'Parents rightly expect the same—or higher—standards of child protection online as they do on a physical school campus. Every live IST classroom is gated behind verified student credentials, hosted by background-checked TN TET and B.Ed. faculty, and archived for academic quality and safeguarding audits.',
          'Just as importantly, we design our daily timetable around healthy screen habits. Mandatory 20-20-20 eye-care intervals, offline textbook and notebook practice blocks, and strictly moderated club spaces ensure that students stay active, focused, and protected from unmoderated peer messaging.',
        ],
        items: [
          { title: 'Educator Background Checks', desc: 'Mandatory identity, credential, and police verification for all staff.' },
          { title: 'Session Recording & Audit', desc: 'Every live class is securely archived for quality and safety review.' },
          { title: 'Parent Visibility', desc: 'Parents can view attendance logs, mentor notes, and upcoming club events anytime.' },
          { title: 'Ergonomic Home Guidance', desc: 'Posture, lighting, and hydration checklists shared at term start.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Technology Requirements', path: '/how-it-works/technology', desc: 'Device & bandwidth setup' },
      { label: 'Parent Learning Partner', path: '/how-it-works/parent-partner', desc: 'How parents stay involved' },
      { label: 'Contact Us', path: '/about/contact', desc: 'Reach our safety & support desk' },
    ],
  },

  // ACADEMICS SUBPAGES
  'academics-subjects': {
    breadcrumbs: [{ label: 'Academics', path: '/programs' }, { label: 'Subjects' }],
    eyebrow: 'Academics • Subject Matrix',
    title: 'Complete LKG–Class 12 Subject Progression',
    subtitle:
      'Every subject follows Tamil Nadu SCERT Samacheer Kalvi textbooks, taught primarily in Tamil with bilingual English terminology.',
    highlights: [
      { title: 'Languages', desc: 'Tamil (Ilakkiyam & Ilakkanam) + English Communication & Literature.' },
      { title: 'STEM Core', desc: 'Mathematics, EVS, Physics, Chemistry, Biology & Computer Science.' },
      { title: 'Humanities & Commerce', desc: 'History, Geography, Civics, Economics, Accountancy & Commerce.' },
    ],
    sections: [
      {
        heading: 'Stage-by-Stage Subject Breakdown',
        paragraphs: [
          'Our curriculum follows the Tamil Nadu SCERT Samacheer Kalvi framework from LKG through Class 12, ensuring complete alignment with state board expectations, quarterly and half-yearly assessments, and SSLC/HSC public examinations. Core concepts in Mathematics, Science, Social Science, and Computer Science are explained in clear, natural Tamil.',
          'To ensure students are fully prepared for university entrance exams and technical careers, key scientific definitions, formulas, and English academic vocabulary are taught bilingually alongside Tamil explanations. Practical activities, virtual lab simulations, and structured writing assignments build lasting fluency in both languages.',
        ],
        items: [
          { meta: 'LKG & UKG', title: 'Early Foundation', desc: 'Tamil Oral & Uyir-Mei, English Phonics, Pre-Math, Nature Discovery, Art & Rhythm.' },
          { meta: 'Classes 1 – 5', title: 'Primary Core', desc: 'Tamil, English, Mathematics, EVS / Science, Social Science, Digital Literacy.' },
          { meta: 'Classes 6 – 8', title: 'Middle School', desc: 'Tamil, English, Mathematics, Physics/Chemistry/Biology, History/Civics/Geography, Python.' },
          { meta: 'Classes 9 – 12', title: 'SSLC & HSC Streams', desc: 'SSLC 5-subject core; HSC Bio-Maths, Computer Science, Commerce, or Humanities.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Curriculum Architecture', path: '/curriculum', desc: 'Samacheer Kalvi & extensible boards' },
      { label: 'Sample Lessons', path: '/academics/sample-lessons', desc: 'Preview Tamil + English teaching' },
      { label: 'STEM Education', path: '/academics/stem', desc: 'Virtual labs & coding' },
    ],
  },

  'academics-stem': {
    breadcrumbs: [{ label: 'Academics', path: '/programs' }, { label: 'STEM Education' }],
    eyebrow: 'Academics • STEM & Innovation',
    title: 'Hands-On STEM, Virtual Labs & Coding in Tamil',
    subtitle:
      'Science and Mathematics come alive through interactive simulations, home experiment kits, and Scratch/Python coding pathways.',
    highlights: [
      { title: 'Virtual Science Labs', desc: 'Safe online Physics, Chemistry, and Biology practicals aligned to SSLC & HSC.' },
      { title: 'Coding from Class 4', desc: 'Visual logic with Scratch transitioning to Python and web fundamentals.' },
      { title: 'Olympiad Readiness', desc: 'Weekly problem-solving clinics for SOF, IMO, and regional STEM fairs.' },
    ],
    sections: [
      {
        heading: 'STEM Modules Across Grades',
        paragraphs: [
          'Strong STEM foundations begin with curiosity rather than memorization. From Primary environmental observations to Higher Secondary Physics, Chemistry, Biology, and Computer Science, our educators use interactive simulations, visual models, and real-world South Indian examples to explain why formulas work.',
          'In Middle and Secondary grades, students practice structured problem-solving, coding fundamentals, and virtual laboratory experiments guided live in Tamil. Regular concept checks and step-by-step numerical feedback help learners build confidence in analytical thinking well before board examinations.',
        ],
        items: [
          { title: 'Primary Discovery Kits', desc: 'Magnets, circuits, seed germination, and measurement activities at home.' },
          { title: 'Middle School Robotics & Python', desc: 'Algorithmic thinking, loops, and data literacy taught in Tamil + English.' },
          { title: 'SSLC & HSC Practical Prep', desc: 'Step-by-step apparatus demonstrations and observation record guidance.' },
          { title: 'South India STEM Hackathon', desc: 'Annual collaborative project showcase judged by industry mentors.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Advanced Learning', path: '/academics/advanced-learning', desc: 'NEET, JEE & honours tracks' },
      { label: 'Student Clubs', path: '/student-life/clubs', desc: 'Young Makers & Coding Guild' },
    ],
  },

  'academics-special-learning': {
    breadcrumbs: [{ label: 'Academics', path: '/programs' }, { label: 'Special Learning Support' }],
    eyebrow: 'Academics • Inclusive Education (SEN)',
    title: 'Compassionate, Individualized Learning Support',
    subtitle:
      'Every child learns differently. Our Special Education Needs (SEN) specialists design calm, home-based accommodations for students with dyslexia, ADHD, or sensory sensitivities.',
    highlights: [
      { title: 'Individualized Education Plan (IEP)', desc: 'Tailored term goals co-created with parents and special educators.' },
      { title: 'Multi-Sensory Tamil & English', desc: 'Phonetic, visual, and audio-assisted reading modules.' },
      { title: 'Low-Stimulation Mode', desc: 'Reduced clutter interface and extended assessment timing.' },
    ],
    sections: [
      {
        heading: 'How We Support Diverse Learners',
        paragraphs: [
          'Every child learns at a distinct pace, and a crowded physical classroom rarely allows time to pause for individual reassurance. Our Special Learning Support framework pairs small-group instruction with patient, Tamil-first remedial clinics so learners who need extra scaffolding never feel left behind.',
          'Educators work closely with parents to identify specific reading, writing, or numeracy gaps early in the term. Adjusted pacing guides, visual study aids, and one-to-one doubt-clearing check-ins give students a calm, stigma-free environment to build steady academic confidence.',
        ],
        items: [
          { title: '1:1 Resource Sessions', desc: 'Dedicated weekly slots with trained SEN educators.' },
          { title: 'Flexible Pacing', desc: 'Pause, replay, and review recorded Tamil explanations without peer pressure.' },
          { title: 'Parent Coaching', desc: 'Practical home-routine strategies shared in Tamil or English.' },
          { title: 'Exam Accommodations', desc: 'Guidance on Tamil Nadu State Board scribe/extra-time provisions where eligible.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Learning Services', path: '/services', desc: 'View SEN support plans in INR' },
      { label: 'Book a Free Demo', path: '/admissions/book-demo', desc: 'Discuss your child’s needs' },
    ],
  },

  'academics-advanced-learning': {
    breadcrumbs: [{ label: 'Academics', path: '/programs' }, { label: 'Advanced Learning' }],
    eyebrow: 'Academics • Honours & Competitive Bridge',
    title: 'Advanced Learning & Competitive Exam Foundations',
    subtitle:
      'For high-achieving students in Classes 6–12 aiming for top State Board ranks alongside NEET, JEE, NTSE, and CUET excellence.',
    highlights: [
      { title: 'Samacheer + NCERT Bridge', desc: 'Connect State Board chapters seamlessly with national entrance concepts.' },
      { title: 'Timed MCQ Clinics', desc: 'Weekly speed-and-accuracy analytics in Physics, Chemistry, Maths & Biology.' },
      { title: 'Mentor-Led Ranker Batches', desc: 'Small evening IST problem-solving rooms for motivated learners.' },
    ],
    sections: [
      {
        heading: 'Honours Pathways',
        paragraphs: [
          'Students who grasp core Samacheer Kalvi chapters quickly need meaningful intellectual stretch rather than repetitive busywork. Our Advanced Learning pathway offers deeper analytical problem sets, Tamil and English debate forums, and olympiad-style mathematics and science challenges.',
          'In Classes 9–12, high-aptitude learners also receive structured mentorship for national competitive pathways, research-style projects, and Higher Secondary stream specialization—helping them turn early curiosity into measurable academic distinction.',
        ],
        items: [
          { title: 'Middle School Olympiad Track', desc: 'Non-routine Mathematics and logical reasoning for Classes 6–8.' },
          { title: 'Class 9–10 Foundation', desc: 'Early conceptual depth in Algebra, Mechanics, and Organic basics.' },
          { title: 'HSC Bio-Maths & NEET/JEE', desc: 'Integrated board + entrance schedule so students never burn out.' },
          { title: 'Commerce & CUET/CA Foundation', desc: 'Case-study accountancy, economics, and quantitative aptitude.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Higher Secondary (11–12)', path: '/academics/higher-secondary', desc: 'Explore HSC streams' },
      { label: 'Career Guidance', path: '/student-life/career-guidance', desc: 'University & entrance roadmaps' },
    ],
  },

  // HOW IT WORKS SUBPAGES
  'how-online-classroom': {
    breadcrumbs: [{ label: 'How It Works', path: '/how-it-works/online-classroom' }, { label: 'Online Classroom' }],
    eyebrow: 'How It Works • Virtual Classroom',
    title: 'Inside the Live Tamil-First Online Classroom',
    subtitle:
      'Built for active participation—not passive video watching. Students raise hands, annotate whiteboards, answer live polls, and ask doubts in Tamil or English.',
    highlights: [
      { title: 'Small Live Cohorts', desc: 'Designed for real teacher-student interaction in every period.' },
      { title: 'Dual-Teacher Moderation', desc: 'Lead educator teaches while co-mentor monitors questions and pacing.' },
      { title: 'Instant Replay Library', desc: 'Every live class is indexed by Samacheer Kalvi chapter.' },
    ],
    sections: [
      {
        heading: 'Classroom Tools & Flow',
        paragraphs: [
          'Each school day begins in a calm, distraction-free virtual classroom built around live two-way interaction in Tamil. Educators present concepts on an interactive digital whiteboard, share Samacheer Kalvi textbook references, and invite students to solve problems step by step.',
          'Unlike passive video lectures, teachers monitor student understanding continuously through live polls, audio check-ins, and guided notebook exercises. Every session is automatically recorded and indexed by chapter so students can revisit difficult topics anytime before term tests.',
        ],
        items: [
          { title: 'Interactive Whiteboard', desc: 'Step-by-step geometry, Tamil grammar trees, and science diagrams.' },
          { title: 'Live Concept Polls', desc: 'Quick 30-second checks ensure nobody is left behind.' },
          { title: 'Breakout Doubt Rooms', desc: 'Small-group afternoon clinics for focused clarification.' },
          { title: 'Parent Attendance Sync', desc: 'Automatic IST check-in notifications for peace of mind.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Daily Schedule (IST)', path: '/how-it-works/daily-schedule', desc: 'See morning & afternoon blocks' },
      { label: 'Technology Requirements', path: '/how-it-works/technology', desc: 'Internet & device checklist' },
    ],
  },

  'how-personalized-learning': {
    breadcrumbs: [{ label: 'How It Works', path: '/how-it-works/personalized-learning' }, { label: 'Personalized Learning' }],
    eyebrow: 'How It Works • Adaptive Pacing',
    title: 'Personalized Learning Tailored to Every Student',
    subtitle:
      'While live classes build community, afternoon practice adapts to each learner’s strengths and growth areas.',
    highlights: [
      { title: 'Diagnostic Onboarding', desc: 'Friendly baseline check identifies foundational gaps in Week 1.' },
      { title: 'Targeted Practice Sets', desc: 'Extra scaffolding where needed; enrichment challenges where ready.' },
      { title: '1:1 Mentor Check-Ins', desc: 'Bi-weekly progress reviews with homeroom mentors.' },
    ],
    sections: [
      {
        heading: 'How Personalization Works',
        paragraphs: [
          'No two learners absorb every subject at the exact same speed. Our digital platform tracks chapter completion, quiz accuracy, and homework feedback so educators and parents can spot strengths and learning gaps early—before quarterly or half-yearly exams arrive.',
          'Based on each student’s progress, teachers recommend targeted recorded revision clips, extra practice worksheets, or evening doubt-clinic slots in Tamil. This responsive loop ensures that fast learners stay challenged while developing learners receive timely, encouraging support.',
        ],
        items: [
          { title: 'Concept Mastery Tracker', desc: 'Visualizes unit-by-unit progress across Samacheer Kalvi chapters.' },
          { title: 'Remedial Doubt Clinics', desc: 'Targeted Tamil revision sessions before term assessments.' },
          { title: 'Choice in Projects', desc: 'Students present projects via posters, models, or coding demos.' },
          { title: 'Parent Visibility', desc: 'Actionable weekly summaries rather than confusing spreadsheets.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Learning Materials', path: '/how-it-works/learning-materials', desc: 'Books & doorstep kits' },
      { label: '1:1 Tutoring Services', path: '/services', desc: 'Optional personalized tutoring' },
    ],
  },

  'how-technology': {
    breadcrumbs: [{ label: 'How It Works', path: '/how-it-works/technology' }, { label: 'Technology Requirements' }],
    eyebrow: 'How It Works • Tech Readiness',
    title: 'Simple Technology Requirements That Work Across South India',
    subtitle:
      'You do not need expensive hardware or fiber broadband. Our classroom runs smoothly on standard laptops, tablets, and 4G mobile hotspots.',
    highlights: [
      { title: 'Minimum 5 Mbps Internet', desc: 'Adaptive video adjusts automatically on 4G/5G mobile data.' },
      { title: 'Any Modern Device', desc: 'Windows/Mac laptop, Chromebook, or Android/iOS tablet (10"+ recommended).' },
      { title: 'Audio Headset', desc: 'Basic wired or Bluetooth headset with mic for clear Tamil/English speaking.' },
    ],
    sections: [
      {
        heading: 'Recommended Home Setup',
        paragraphs: [
          'Online schooling should never require expensive hardware or fiber-optic internet. Our virtual classroom is engineered to run smoothly on any standard laptop, desktop, or tablet with a stable 4G mobile hotspot or home broadband connection.',
          'Low-bandwidth adaptive audio keeps Tamil explanations crystal clear even when network speeds fluctuate, while downloadable PDF study guides and offline workbook assignments minimize continuous screen time throughout the afternoon.',
        ],
        items: [
          { meta: 'Hardware', title: 'Laptop or Tablet', desc: '4 GB RAM or higher, front camera, Chrome/Edge/Safari browser.' },
          { meta: 'Connectivity', title: '4G / Broadband', desc: 'Stable 5–10 Mbps connection; offline PDFs available for revision.' },
          { meta: 'Environment', title: 'Quiet Study Corner', desc: 'Well-lit desk with ergonomic chair height.' },
          { meta: 'Support', title: 'IST Tech Helpdesk', desc: 'Live onboarding test call before the first day of school.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Help Center', path: '/resources/help-center', desc: 'Troubleshooting & setup guides' },
      { label: 'Book a Free Demo', path: '/admissions/book-demo', desc: 'Test the classroom on your device' },
    ],
  },

  'how-learning-materials': {
    breadcrumbs: [{ label: 'How It Works', path: '/how-it-works/learning-materials' }, { label: 'Learning Materials' }],
    eyebrow: 'How It Works • Books & Kits',
    title: 'Samacheer Kalvi Textbooks & Doorstep Activity Kits',
    subtitle:
      'Digital learning works best when paired with physical books, handwriting practice, and tactile science/craft kits delivered to your home.',
    highlights: [
      { title: 'SCERT Samacheer Kalvi Books', desc: 'Complete Term I–III textbooks and bilingual workbooks.' },
      { title: 'LKG–Class 5 Activity Box', desc: 'Tamil letter cards, math manipulatives, art & craft supplies.' },
      { title: 'Pan-South India Courier', desc: 'Dispatched to your PIN code before the June academic start.' },
    ],
    sections: [
      {
        heading: 'What Arrives in Your Kit',
        paragraphs: [
          'Every enrolled student receives structured digital access to Tamil Nadu Samacheer Kalvi chapter summaries, bilingual terminology glossaries, solved model question papers, and term-wise revision checklists organized cleanly by subject.',
          'Offline learning remains central to our pedagogy: students complete handwritten notebook exercises, diagrams, and practical records at home, then upload snapshots or PDFs for line-by-line teacher evaluation and constructive written feedback.',
        ],
        items: [
          { title: 'Printed Textbooks & Workbooks', desc: 'Reduces screen fatigue for reading and writing practice.' },
          { title: 'Science & Geometry Tools', desc: 'Hands-on experiment materials for Classes 4–10.' },
          { title: 'Digital e-Library Access', desc: 'Annotated Tamil & English notes, flashcards, and past papers.' },
          { title: 'Zero Extra Shipping Hassle', desc: 'Tracked delivery across Tamil Nadu, Puducherry, and South India.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Study Materials', path: '/resources/study-materials', desc: 'Sample worksheets & notes' },
      { label: 'Fees & Kit Breakdown', path: '/admissions/fees', desc: 'View INR tuition & kit fees' },
    ],
  },

  // STUDENT LIFE SUBPAGES
  'student-competitions': {
    breadcrumbs: [{ label: 'Student Life', path: '/student-life' }, { label: 'Competitions' }],
    eyebrow: 'Student Life • Academic & Cultural Contests',
    title: 'Competitions, Olympiads & Tamil Pattimandram',
    subtitle:
      'Students build confidence by representing their houses in Tamil debate, coding challenges, and national STEM Olympiads.',
    highlights: [
      { title: 'Muthamizh Pattimandram', desc: 'Inter-house Tamil debate, Thirukkural recitation & essay contests.' },
      { title: 'STEM & Coding Sprints', desc: 'Problem-solving hackathons for Classes 4–12.' },
      { title: 'National Olympiads', desc: 'Guided registration and prep for Math, Science, and English Olympiads.' },
    ],
    sections: [
      {
        heading: 'Annual Competition Tracks',
        paragraphs: [
          'Healthy competition helps students discover their strengths beyond routine exams. Throughout the academic year, learners participate in inter-cohort Tamil elocution, Thirukkural recitation, mathematics olympiad challenges, and virtual science exhibitions.',
          'Every competition is structured to reward original thinking, clear communication, and sportsmanship. Students receive mentor feedback on their entries and earn digital certificates recognizing both academic excellence and creative effort.',
        ],
        items: [
          { title: 'Thirukkural & Tamil Elocution', desc: 'Term-wise cultural showcases celebrating classical Tamil.' },
          { title: 'South India Math Challenge', desc: 'Speed arithmetic and logical reasoning tournaments.' },
          { title: 'Young Innovators Expo', desc: 'Home science models and software prototypes judged live.' },
          { title: 'Creative Arts & Carnatic Vocal', desc: 'Drawing, classical music, and storytelling awards.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Student Clubs', path: '/student-life/clubs', desc: 'Weekly IST club meetings' },
      { label: 'Events Calendar', path: '/student-life/events', desc: 'Pongal Vizha & Annual Day' },
    ],
  },

  'student-events': {
    breadcrumbs: [{ label: 'Student Life', path: '/student-life' }, { label: 'Events' }],
    eyebrow: 'Student Life • Celebrations & Showcases',
    title: 'Cultural Festivals, Science Expos & Hybrid Meetups',
    subtitle:
      'Our academic calendar celebrates South Indian heritage alongside modern scientific inquiry.',
    highlights: [
      { title: 'Pongal Muthamizh Vizha', desc: 'January live cultural celebration with music, kolams & poetry.' },
      { title: 'National Science Day Expo', desc: 'February student experiment demonstrations.' },
      { title: 'Regional Hybrid Meetups', desc: 'Optional weekend gatherings in Chennai, Coimbatore, Madurai & Trichy.' },
    ],
    sections: [
      {
        heading: 'Upcoming 2026–27 Highlights',
        paragraphs: [
          'A vibrant school community thrives on shared traditions and celebrations. Our virtual calendar brings South Indian families together for Tamil Literary Day, National Science Day showcases, Pongal cultural assemblies, and annual student talent festivals.',
          'Events are scheduled during convenient IST windows so parents and grandparents can join from home, celebrate student presentations, and experience the warmth of a connected school community across districts.',
        ],
        items: [
          { meta: 'June 2026', title: 'Inauguration & House Induction', desc: 'Welcome assembly for new LKG–Class 12 scholars.' },
          { meta: 'August 2026', title: 'Independence Day & Coding Fest', desc: 'Patriotic showcase and Scratch/Python project fair.' },
          { meta: 'January 2027', title: 'Pongal Cultural Vizha', desc: 'Folk arts, Carnatic recitals, and Tamil literary awards.' },
          { meta: 'April 2027', title: 'Annual Graduation & Awards', desc: 'Celebrating academic milestones and club leadership.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Student Community', path: '/student-life/community', desc: 'Houses & peer groups' },
      { label: 'Student Experience', path: '/student-life', desc: 'Overview of student life' },
    ],
  },

  'student-sports-wellness': {
    breadcrumbs: [{ label: 'Student Life', path: '/student-life' }, { label: 'Sports and Wellness' }],
    eyebrow: 'Student Life • Health & Balance',
    title: 'Sports, Yoga & Digital Wellness',
    subtitle:
      'Learning from home frees up hours every afternoon for local sports academies, classical dance, yoga, and outdoor play.',
    highlights: [
      { title: 'Live Morning Yoga & Stretch', desc: 'Guided 15-minute posture & breathing sessions in IST.' },
      { title: 'Time for Local Sports', desc: 'Finishing live classes by afternoon lets athletes train in cricket, badminton, or swimming.' },
      { title: 'Mindfulness & Exam Calm', desc: 'Counsellor-led stress management for SSLC & HSC students.' },
    ],
    sections: [
      {
        heading: 'Holistic Wellness Pillars',
        paragraphs: [
          'Academic focus depends on physical vitality and emotional balance. Because our morning live timetable finishes without hours lost to bus travel, students have dedicated afternoon time for outdoor play, athletics, yoga, and family routines.',
          'Our wellness curriculum reinforces posture ergonomics, hydration, 20-20-20 eye-care habits, and age-appropriate mindfulness check-ins—helping students build sustainable study habits without exam burnout.',
        ],
        items: [
          { title: 'Screen-Hygiene Schedule', desc: 'Built-in 20-minute offline breaks between morning periods.' },
          { title: 'Student Athlete Flexibility', desc: 'Recorded class access for district/state-level sports participants.' },
          { title: 'Nutrition & Sleep Talks', desc: 'Term workshops for parents and teens on healthy routines.' },
          { title: 'Peer Wellness Circles', desc: 'Safe spaces to build confidence and friendships.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Daily IST Schedule', path: '/how-it-works/daily-schedule', desc: 'See built-in breaks' },
      { label: 'Student Safety', path: '/about/student-safety', desc: 'Child-safe digital standards' },
    ],
  },

  'student-career-guidance': {
    breadcrumbs: [{ label: 'Student Life', path: '/student-life' }, { label: 'Career Guidance' }],
    eyebrow: 'Student Life • Future Readiness',
    title: 'Career Guidance & University Counselling (Classes 9–12)',
    subtitle:
      'Structured mentoring for HSC group selection, TNEA Engineering, NEET Medical, CLAT Law, CA Commerce, and CUET admissions.',
    highlights: [
      { title: 'Class 10 Stream Mapping', desc: 'Aptitude & interest discovery before choosing HSC Groups I–IV.' },
      { title: '1-on-1 Family Counselling', desc: 'Conducted in Tamil or English with parents and students together.' },
      { title: 'Entrance & Scholarship Alerts', desc: 'Timely reminders for Tamil Nadu & national university portals.' },
    ],
    sections: [
      {
        heading: 'Pathways We Support',
        paragraphs: [
          'Choosing the right Higher Secondary stream and university pathway is one of the biggest decisions for Indian families. Beginning in Class 9, our counsellors host structured Tamil and English career orientation sessions covering Engineering, Medicine, Commerce, Law, Design, and Humanities.',
          'In Classes 11–12, students receive practical guidance on subject combinations, state and national entrance timelines, scholarship portals, and portfolio preparation—empowering families to make calm, well-informed academic choices.',
        ],
        items: [
          { title: 'Engineering & Tech (TNEA / JEE)', desc: 'Guidance on Anna University, NITs, IIITs & computer science careers.' },
          { title: 'Medicine & Allied Health (NEET)', desc: 'Preparation pacing and Tamil Nadu medical counselling overview.' },
          { title: 'Commerce, CA & Management', desc: 'Roadmaps for Chartered Accountancy, B.Com Honours, and IPMAT.' },
          { title: 'Humanities, Law & Design', desc: 'CLAT, NID/UCEED, and civil service foundation orientation.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Higher Secondary (11–12)', path: '/academics/higher-secondary', desc: 'View 4 HSC streams' },
      { label: 'Advanced Learning', path: '/academics/advanced-learning', desc: 'Competitive exam bridge' },
    ],
  },

  'student-community': {
    breadcrumbs: [{ label: 'Student Life', path: '/student-life' }, { label: 'Student Community' }],
    eyebrow: 'Student Life • Peer Connection',
    title: 'Houses, Study Circles & South India Student Community',
    subtitle:
      'Students belong to vibrant cross-district houses named after South Indian rivers—Cauvery, Vaigai, Tamirabarani, and Palar.',
    highlights: [
      { title: 'Four Student Houses', desc: 'Friendly inter-house points for attendance, kindness, and club participation.' },
      { title: 'Peer Study Rooms', desc: 'Moderated afternoon group revision for SSLC & HSC cohorts.' },
      { title: 'Student Council', desc: 'Elected student leaders from Classes 8–12 co-host assemblies.' },
    ],
    sections: [
      {
        heading: 'How Students Connect',
        paragraphs: [
          'Learning is richer when students belong to a respectful, encouraging peer group. Through teacher-moderated clubs, group science projects, and cultural showcases, learners build friendships with peers across Chennai, Coimbatore, Madurai, and beyond.',
          'All community spaces are actively supervised by faculty, with clear digital citizenship norms and zero unmoderated private messaging—giving students a safe, welcoming space to share ideas and grow in confidence.',
        ],
        items: [
          { title: 'Cross-District Friendships', desc: 'A student in Tirunelveli collaborates with peers in Chennai and Bengaluru.' },
          { title: 'Monthly House Assemblies', desc: 'Student-led showcases, quizzes, and birthday shoutouts.' },
          { title: 'Buddy Onboarding', desc: 'New transfer students are paired with a friendly peer buddy in Week 1.' },
          { title: 'Safe Moderation', desc: 'All community spaces are supervised by homeroom mentors.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Clubs', path: '/student-life/clubs', desc: 'Explore weekly clubs' },
      { label: 'Events', path: '/student-life/events', desc: 'Annual cultural & STEM calendar' },
    ],
  },

  // ADMISSIONS SUBPAGES
  'admissions-eligibility': {
    breadcrumbs: [{ label: 'Admissions', path: '/admissions' }, { label: 'Eligibility' }],
    eyebrow: 'Admissions • Eligibility Criteria',
    title: 'Age & Academic Eligibility for LKG to Class 12',
    subtitle:
      'Following Tamil Nadu school education norms for age readiness and previous grade completion.',
    highlights: [
      { title: 'LKG & UKG', desc: '3.5+ years for LKG and 4.5+ years for UKG as of July 31, 2026.' },
      { title: 'Classes 1 – 9', desc: 'Completion of previous grade from a recognized school with valid TC/EMIS.' },
      { title: 'Class 11 (HSC)', desc: 'Pass in Class 10 SSLC / CBSE / ICSE Public Examination.' },
    ],
    sections: [
      {
        heading: 'Readiness & Placement',
        paragraphs: [
          'Admissions are open for Kindergarten (LKG and UKG) through Class 12 following standard Tamil Nadu school-education age readiness guidelines and grade progression norms. Families can apply whether their child is starting school for the first time or transferring mid-journey.',
          'Students joining from Tamil Nadu State Board, CBSE, ICSE, or other recognized boards are supported with a gentle academic bridge review so they settle comfortably into Tamil-first Samacheer Kalvi instruction and IST class routines.',
        ],
        items: [
          { title: 'No Stressful Entrance Test (LKG–8)', desc: 'Only a friendly 20-minute Tamil/English interaction to understand learning comfort.' },
          { title: 'Class 9–12 Stream Review', desc: 'Brief academic readiness check for Maths/Science stream placement.' },
          { title: 'Mid-Year Transfers', desc: 'Considered case-by-case with valid Transfer Certificate and EMIS record.' },
          { title: 'Diaspora & Relocating Families', desc: 'Tamil-speaking families outside TN welcome with Samacheer Kalvi orientation.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Transfer Students', path: '/admissions/transfer-students', desc: 'TC & EMIS process' },
      { label: 'Admission Checklist', path: '/admissions/checklist', desc: 'Required Indian documents' },
      { label: 'Apply Now', path: '/admissions/apply', desc: 'Start online application' },
    ],
  },

  'admissions-transfer': {
    breadcrumbs: [{ label: 'Admissions', path: '/admissions' }, { label: 'Transfer Students' }],
    eyebrow: 'Admissions • Transfer & EMIS',
    title: 'Smooth Transfer Certificate (TC) & EMIS Onboarding',
    subtitle:
      'Switching from a physical school or another board? Our admissions desk guides you step-by-step through TC and Tamil Nadu EMIS migration.',
    highlights: [
      { title: 'Dedicated TC Coordinator', desc: 'We issue an admission confirmation letter so your current school releases TC smoothly.' },
      { title: 'Tamil Nadu EMIS Continuity', desc: 'Seamless student profile transfer on the state EMIS portal.' },
      { title: 'Bridge Modules', desc: '2-week Tamil & Samacheer Kalvi orientation for students switching from CBSE/ICSE.' },
    ],
    sections: [
      {
        heading: '3-Step Transfer Process',
        paragraphs: [
          'Transferring schools mid-year or between academic terms should be straightforward and stress-free. Our admissions desk guides parents step by step through Transfer Certificate (TC), EMIS record coordination, and previous mark-sheet verification.',
          'Once a family creates a Parent/Guardian account and submits their transfer details, an academic counsellor conducts a friendly grade-readiness conversation in Tamil or English to ensure smooth placement into the right cohort.',
        ],
        items: [
          { title: '1. Provisional Seat Lock', desc: 'Apply with your child’s latest marks card and Aadhaar.' },
          { title: '2. Submit Original TC & EMIS', desc: 'Upload scanned TC; our desk completes EMIS transfer.' },
          { title: '3. Start Live Classes & Bridge', desc: 'Receive portal credentials, books, and peer buddy welcome.' },
          { title: 'Mid-Term Support', desc: 'Mentors help transfer students catch up on Term I/II units.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Admission Checklist', path: '/admissions/checklist', desc: 'Full document list' },
      { label: 'Book a Free Demo', path: '/admissions/book-demo', desc: 'Speak with our TC advisor' },
    ],
  },

  // RESOURCES SUBPAGES
  'resources-parents': {
    breadcrumbs: [{ label: 'Resources', path: '/resources/parents' }, { label: 'Parent Resources' }],
    eyebrow: 'Resources • For Parents',
    title: 'Parent & Learning Partner Resource Hub',
    subtitle:
      'Practical handbooks, IST routine planners, and bilingual guides to help South Indian parents support home learning effortlessly.',
    highlights: [
      { title: 'Learning Partner Handbook', desc: 'Available in English and Tamil for LKG–Class 12.' },
      { title: 'Home Study Space Guide', desc: 'Simple tips for lighting, quiet corners, and desk ergonomics.' },
      { title: 'PTM & Portal Walkthroughs', desc: 'Step-by-step guides to checking attendance and Term I–III grades.' },
    ],
    sections: [
      {
        heading: 'Featured Parent Guides',
        paragraphs: [
          'Parents are essential Learning Partners—especially in Kindergarten and Primary grades—without needing to act as full-time tutors. Our Parent Resource hub provides simple weekly study checklists, PTM preparation guides, and home-ergonomics tips.',
          'Clear INR fee schedules, term-wise exam calendars, and Tamil/English orientation guides help families stay organized and confident throughout every stage of the academic year.',
        ],
        items: [
          { title: 'First 14 Days at KalviNet', desc: 'Checklist for kit unboxing, login setup, and morning routine.' },
          { title: 'Supporting Tamil & English Reading', desc: '15-minute daily family reading habits for Classes 1–5.' },
          { title: 'Navigating SSLC & HSC Calmly', desc: 'How parents can encourage consistency without exam anxiety.' },
          { title: 'Healthy Screen Habits', desc: 'Offline afternoon activities and eye-rest practices.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Parent Learning Partner', path: '/how-it-works/parent-partner', desc: 'Role overview' },
      { label: 'Webinars', path: '/resources/webinars', desc: 'Join live parent sessions' },
    ],
  },

  'resources-students': {
    breadcrumbs: [{ label: 'Resources', path: '/resources/students' }, { label: 'Student Resources' }],
    eyebrow: 'Resources • For Students',
    title: 'Student Planners, Exam Tips & Revision Tools',
    subtitle:
      'Everything students need to stay organized—weekly IST planners, Samacheer Kalvi formula sheets, and board exam presentation tips.',
    highlights: [
      { title: 'Term I–III Study Planners', desc: 'Printable and digital weekly trackers.' },
      { title: 'SSLC & HSC Answer Presentation', desc: 'How to structure diagrams, steps, and Tamil annotations.' },
      { title: 'Club & Olympiad Guides', desc: 'Sign-up calendars and reading lists.' },
    ],
    sections: [
      {
        heading: 'Student Toolkits',
        paragraphs: [
          'Independent study skills grow when students have clear, reliable tools at their fingertips. Our Student Resource library brings together IST exam timetables, chapter-wise revision planners, formula sheets, and Tamil/English glossaries.',
          'Before Quarterly, Half-Yearly, and Annual Board examinations, learners can access curated model question papers and time-management guides designed to reduce exam anxiety and improve written presentation.',
        ],
        items: [
          { title: 'Maths & Science Formula Vault', desc: 'Quick-reference sheets for Classes 6–12.' },
          { title: 'Tamil Ilakkanam Cheat-Sheets', desc: 'Clear grammar rules and Thirukkural memory aids.' },
          { title: 'Time-Management Templates', desc: 'Balancing live classes, practice, and hobbies.' },
          { title: 'Peer Doubt Etiquette', desc: 'How to ask great questions in live classrooms.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Study Materials', path: '/resources/study-materials', desc: 'Downloadable sample notes' },
      { label: 'Sample Lessons', path: '/academics/sample-lessons', desc: 'Try interactive previews' },
    ],
  },

  'resources-study-materials': {
    breadcrumbs: [{ label: 'Resources', path: '/resources/study-materials' }, { label: 'Study Materials' }],
    eyebrow: 'Resources • Academic Library',
    title: 'Samacheer Kalvi Study Materials & Model Papers',
    subtitle:
      'Structured chapter summaries, bilingual glossaries, and Tamil Nadu State Board model question papers for Classes 1–12.',
    highlights: [
      { title: 'Chapter-Wise Tamil Summaries', desc: 'Clear conceptual notes for rapid revision.' },
      { title: 'Bilingual Glossary', desc: 'Tamil-to-English scientific & mathematical term pairs.' },
      { title: 'Model Question Banks', desc: 'Quarterly, Half-Yearly, SSLC & HSC blueprint papers.' },
    ],
    sections: [
      {
        heading: 'Library Categories',
        paragraphs: [
          'Our Study Materials repository organizes Samacheer Kalvi notes, chapter summaries, diagram banks, and solved sample papers by grade and subject so students never waste time searching across scattered links.',
          'Every resource is reviewed by subject faculty to match current Tamil Nadu SCERT textbooks and marking schemes, combining clear Tamil explanations with standard English terminology for confident exam writing.',
        ],
        items: [
          { title: 'LKG–Class 5 Activity Sheets', desc: 'Phonics, Uyir-Mei tracing, and visual math puzzles.' },
          { title: 'Class 6–8 Concept Capsules', desc: 'Science diagrams and step-by-step algebra examples.' },
          { title: 'Class 10 SSLC Revision Packs', desc: '1-mark, 2-mark, and 5-mark high-yield question sets.' },
          { title: 'Class 12 HSC Stream Guides', desc: 'Solved past-year papers for Bio-Maths, CS & Commerce.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Curriculum Overview', path: '/curriculum', desc: 'Explore Samacheer Kalvi structure' },
      { label: 'Student Resources', path: '/resources/students', desc: 'Planners & exam tips' },
    ],
  },

  'resources-webinars': {
    breadcrumbs: [{ label: 'Resources', path: '/resources/webinars' }, { label: 'Webinars' }],
    eyebrow: 'Resources • Live IST Sessions',
    title: 'Parent & Student Webinars (IST)',
    subtitle:
      'Join our educators and academic counsellors for free live sessions on Tamil-first learning, Samacheer Kalvi transitions, and HSC career planning.',
    highlights: [
      { title: 'Weekend IST Slots', desc: 'Held Saturdays at 11:00 AM IST and 05:00 PM IST.' },
      { title: 'Bilingual Q&A', desc: 'Ask questions live in Tamil or English.' },
      { title: 'Free Registration', desc: 'Open to all South Indian families.' },
    ],
    sections: [
      {
        heading: 'Upcoming Sessions',
        paragraphs: [
          'Open communication between educators and families builds trust. Each month, we host live IST webinars in Tamil and English covering topics such as Kindergarten readiness, SSLC/HSC board exam strategy, healthy screen habits, and career planning.',
          'Parents can register in advance to submit questions live to senior faculty and counsellors, or watch recorded webinar summaries at their convenience.',
        ],
        items: [
          { meta: 'Saturday • 11:00 AM IST', title: 'Why Mother-Tongue Instruction Boosts STEM', desc: 'With Lead Educators Kavitha B. & Aravindhan S.' },
          { meta: 'Saturday • 05:00 PM IST', title: 'Choosing Class 11 HSC Groups After SSLC', desc: 'Comparing Bio-Maths, CS, Commerce & Humanities.' },
          { meta: 'Sunday • 10:30 AM IST', title: 'Day in the Life: LKG–Class 5 Live Walkthrough', desc: 'For parents exploring early childhood digital schooling.' },
          { meta: 'Wednesday • 06:30 PM IST', title: 'TC & EMIS Transfer Q&A Desk', desc: 'Live guidance on switching schools smoothly.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'Book a 1-on-1 Demo', path: '/admissions/book-demo', desc: 'Prefer a personal session?' },
      { label: 'Blog', path: '/resources/blog', desc: 'Read our latest articles' },
    ],
  },

  'resources-help-center': {
    breadcrumbs: [{ label: 'Resources', path: '/resources/help-center' }, { label: 'Help Center' }],
    eyebrow: 'Resources • Support Desk',
    title: 'Help Center & Family Support (IST)',
    subtitle:
      'Need help with admissions, portal login, kit delivery, or classroom audio? Our Chennai support desk is ready in Tamil and English.',
    highlights: [
      { title: 'IST Helpline', desc: '+91 44 4012 8900 • Mon–Sat, 08:30 AM – 06:30 PM IST.' },
      { title: 'WhatsApp Support', desc: '+91 98400 12345 for quick document & kit status checks.' },
      { title: 'Email Desk', desc: 'admissions@kalvinet.edu.in with 4-hour business response.' },
    ],
    sections: [
      {
        heading: 'Common Support Topics',
        paragraphs: [
          'Whenever a family has a question about admissions, INR fee installments, classroom audio, or portal access, our Chennai-based support desk is ready to assist in both Tamil and English during IST hours.',
          'Browse step-by-step troubleshooting guides for 4G bandwidth optimization, password recovery, and assignment uploads, or raise a direct support request for prompt, personal follow-up.',
        ],
        items: [
          { title: 'Portal & Password Reset', desc: 'Use School Login -> Need Help or message your homeroom mentor.' },
          { title: 'Kit & Textbook Tracking', desc: 'Dispatched via tracked courier across all South Indian PIN codes.' },
          { title: 'Live Audio / Video Check', desc: 'Run a 2-minute browser mic & speaker test before class.' },
          { title: 'Fee Receipts & INR Invoices', desc: 'Instant GST/fee receipts downloadable from the parent portal.' },
        ],
      },
    ],
    relatedLinks: [
      { label: 'FAQs', path: '/faqs', desc: 'Searchable knowledge base' },
      { label: 'Contact Us', path: '/about/contact', desc: 'Send a direct message' },
    ],
  },
};

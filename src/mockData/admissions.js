export const ADMISSION_STEPS = [
  {
    step: 1,
    title: 'Discover Your Program & Hub',
    description: 'Select your child’s grade (LKG–Class 12), Tamil Nadu Samacheer Kalvi track, and preferred learning mode.',
    timeline: '5 Minutes',
  },
  {
    step: 2,
    title: 'Submit Online Application & Documents',
    description: 'Complete the digital form and upload scanned copies of Birth Certificate, Aadhaar, and previous Transfer Certificate (TC).',
    timeline: 'Same Day',
  },
  {
    step: 3,
    title: 'Academic Readiness Interaction',
    description: 'A friendly 20-minute Tamil & English interaction with our Academic Counsellor (no stressful entrance exam for LKG–Class 8).',
    timeline: 'Within 48 Hours',
  },
  {
    step: 4,
    title: 'Fee Payment & Kit Dispatch',
    description: 'Confirm admission via UPI / NetBanking / EMI in INR, receive your EMIS & student portal login, and get textbooks/kits delivered.',
    timeline: '3–5 Days',
  },
];

export const INDIAN_DOCUMENT_CHECKLIST = [
  {
    name: 'Birth Certificate',
    requiredFor: 'All Grades (LKG – Class 12)',
    notes: 'Issued by Municipal Corporation / Town Panchayat.',
  },
  {
    name: 'Student & Parent Aadhaar Card',
    requiredFor: 'All Grades (LKG – Class 12)',
    notes: 'Used for Tamil Nadu EMIS registration and identity verification.',
  },
  {
    name: 'Transfer Certificate (TC) & EMIS Number',
    requiredFor: 'Classes 2 – 12',
    notes: 'Original TC from previous recognized school; EMIS transfer handled smoothly.',
  },
  {
    name: 'Previous Year Marks Card / Progress Report',
    requiredFor: 'Classes 1 – 12',
    notes: 'Class 10 SSLC Marksheet required for Class 11 HSC admission.',
  },
  {
    name: 'Passport-Size Photographs (2)',
    requiredFor: 'All Grades',
    notes: 'Digital upload during online onboarding.',
  },
  {
    name: 'Community / Scholarship Certificate (Optional)',
    requiredFor: 'Scholarship Applicants',
    notes: 'Required only if applying for merit-cum-means or state scholarship concessions.',
  },
];

export const FEE_SCHEDULE_INR = [
  { bandId: 'foundation', label: 'Foundation (LKG & UKG)', annualFee: 24000, termFee: 8500, kitFee: 2500 },
  { bandId: 'primary', label: 'Primary (Classes 1 – 5)', annualFee: 32000, termFee: 11200, kitFee: 3000 },
  { bandId: 'middle', label: 'Middle (Classes 6 – 8)', annualFee: 38000, termFee: 13200, kitFee: 3500 },
  { bandId: 'sslc', label: 'High School / SSLC (Classes 9 – 10)', annualFee: 44000, termFee: 15200, kitFee: 4000 },
  { bandId: 'hsc', label: 'Higher Secondary / HSC (Classes 11 – 12)', annualFee: 52000, termFee: 18000, kitFee: 4500 },
];

export const ACADEMIC_CALENDAR_IST = [
  { month: 'June 2026', milestone: 'Academic Year Inauguration & Term I Begins (Classes 1–12)' },
  { month: 'September 2026', milestone: 'Quarterly Examinations & Term I Parent-Teacher Connect' },
  { month: 'October 2026', milestone: 'Term II Begins & Navaratri / Deepavali Cultural Showcase' },
  { month: 'December 2026', milestone: 'Half-Yearly Examinations & SSLC/HSC Revision Bootcamp' },
  { month: 'January 2027', milestone: 'Pongal Tamil Literary Fest & Term III Begins' },
  { month: 'March – April 2027', milestone: 'Annual Assessments & TN SSLC / HSC Public Examinations' },
];

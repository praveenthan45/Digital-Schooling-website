/**
 * Extensible Indian Curriculum Registry
 * Initial focus: Tamil Nadu State Board (Samacheer Kalvi).
 * Add new boards by appending entries to CURRICULA_REGISTRY without refactoring UI components.
 */
export const CURRICULA_REGISTRY = {
  tn_samacheer: {
    id: 'tn_samacheer',
    name: 'Tamil Nadu State Board (Samacheer Kalvi)',
    shortName: 'TN Samacheer Kalvi',
    status: 'active',
    isDefault: true,
    primaryTeachingLanguage: 'Tamil',
    secondLanguage: 'English',
    gradesSupported: 'LKG, UKG & Classes 1–12',
    examMilestones: ['Class 10 SSLC Public Exam', 'Class 11 HSC Year 1', 'Class 12 HSC Year 2'],
    academicCalendar: 'June – March (Term I, II, III for Classes 1–9; Annual/Public for 10–12)',
    highlights: [
      '100% aligned with SCERT Tamil Nadu Samacheer Kalvi textbooks',
      'Concept explanations delivered primarily in clear, everyday Tamil',
      'Bilingual Tamil + English academic terminology for smooth STEM transition',
      'Dedicated SSLC & HSC Public Exam blueprint & model test series',
    ],
    badgeLabel: 'Primary Curriculum',
  },
  cbse: {
    id: 'cbse',
    name: 'Central Board of Secondary Education (CBSE)',
    shortName: 'CBSE',
    status: 'upcoming',
    isDefault: false,
    primaryTeachingLanguage: 'Tamil / English (Bilingual)',
    secondLanguage: 'Hindi / Tamil',
    gradesSupported: 'Classes 1–12 (Planned)',
    examMilestones: ['Class 10 AISSE', 'Class 12 AISSCE'],
    academicCalendar: 'April – March',
    highlights: [
      'NCERT-aligned modules with Tamil conceptual bridge sessions',
      'Integrated JEE / NEET & CUET competency-based question banks',
      'Continuous internal assessment & portfolio tracking',
    ],
    badgeLabel: 'Expanding 2027–28',
  },
  icse: {
    id: 'icse',
    name: 'Council for the Indian School Certificate (ICSE / ISC)',
    shortName: 'ICSE / ISC',
    status: 'extensible',
    isDefault: false,
    primaryTeachingLanguage: 'English with Tamil Support',
    secondLanguage: 'Tamil',
    gradesSupported: 'Classes 1–12 (Roadmap)',
    examMilestones: ['Class 10 ICSE', 'Class 12 ISC'],
    academicCalendar: 'June – March',
    highlights: [
      'Deep analytical humanities, literature, and laboratory science focus',
      'Structured internal project & practical guidance',
    ],
    badgeLabel: 'Extensible Track',
  },
  tn_matric: {
    id: 'tn_matric',
    name: 'Tamil Nadu Matriculation Framework',
    shortName: 'TN Matriculation',
    status: 'extensible',
    isDefault: false,
    primaryTeachingLanguage: 'English & Tamil',
    secondLanguage: 'Tamil',
    gradesSupported: 'LKG – Class 10 (Roadmap)',
    examMilestones: ['Class 10 SSLC'],
    academicCalendar: 'June – March',
    highlights: [
      'Aligned with Tamil Nadu Directorate of Matriculation Schools',
      'Enhanced English communication alongside Samacheer Kalvi core',
    ],
    badgeLabel: 'Extensible Track',
  },
};

export const getActiveCurricula = () =>
  Object.values(CURRICULA_REGISTRY).filter((c) => c.status === 'active');

export const getAllCurricula = () => Object.values(CURRICULA_REGISTRY);

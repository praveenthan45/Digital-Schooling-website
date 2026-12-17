import { z } from 'zod';

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number (starts with 6–9).');

export const indianPinSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit Indian PIN code (cannot start with 0).');

export const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address.');

export const parentAccountSchema = z
  .object({
    firstName: z.string().trim().min(2, 'First name is required (min 2 characters).'),
    lastName: z.string().trim().min(1, 'Last name is required.'),
    email: emailSchema,
    confirmEmail: emailSchema,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/\d/, 'Include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    country: z.string().min(1, 'Please select a country.'),
    state: z.string().min(1, 'Please select State'),
    phone: indianPhoneSchema,
    optInSms: z.boolean().optional(),
    contactPreference: z.enum(['Phone', 'Email', 'WhatsApp / SMS']),
  })
  .refine((data) => data.email.toLowerCase() === data.confirmEmail.toLowerCase(), {
    message: 'Email addresses do not match.',
    path: ['confirmEmail'],
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const admissionApplicationSchema = z.object({
  // Step 1: Student Information (Fictional Demo Only)
  studentFirstName: z.string().trim().min(2, 'Student first name is required (min 2 characters).'),
  studentLastName: z.string().trim().min(1, 'Student last name is required.'),
  dob: z.string().min(1, 'Date of birth is required.'),
  gender: z.enum(['Female', 'Male', 'Prefer not to say']),
  motherTongue: z.string().min(1, 'Please select primary/mother tongue.'),

  // Step 2: Parent / Guardian Information
  guardianName: z.string().trim().min(2, 'Parent or guardian full name is required.'),
  relationship: z.enum(['Mother', 'Father', 'Legal Guardian']),
  guardianPhone: indianPhoneSchema,
  guardianEmail: emailSchema,
  alternatePhone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^(\+91[\s-]?)?[6-9]\d{9}$/.test(val),
      'Alternate number must be a valid 10-digit Indian mobile number.'
    ),

  // Step 3: Address & Regional Information
  addressLine: z.string().trim().min(5, 'Please enter a valid street/locality address.'),
  state: z.string().min(1, 'State / UT is required.'),
  district: z.string().min(1, 'District / City is required.'),
  pinCode: indianPinSchema,

  // Step 4: Previous Academic Information
  previousSchool: z.string().trim().min(2, 'Previous school name (or "First Time Learner") is required.'),
  previousBoard: z.string().min(1, 'Please select previous curriculum/board.'),
  lastGradeCompleted: z.string().min(1, 'Please select last completed grade.'),
  tcAvailable: z.enum(['Yes, Ready', 'Will Submit Before June', 'Not Applicable (LKG/UKG/Class 1)']),

  // Step 5: School, Grade & Curriculum Selection
  schoolId: z.string().min(1, 'Please select a school.'),
  academicYear: z.string().min(1, 'Academic year is required.'),
  targetGrade: z.string().min(1, 'Target grade is required.'),
  targetCurriculum: z.string().min(1, 'Curriculum is required.'),
  hscStream: z.string().optional(),
  paymentPlan: z.enum(['annual', 'term']),

  // Step 6: Simulated Document Upload (Metadata Only)
  docBirthCert: z.string().min(1, 'Please attach a sample Birth Certificate file (demo only).'),
  docAddressProof: z.string().min(1, 'Please attach a sample Address Proof file (demo only).'),
  docPreviousMarks: z.string().optional(),
  docTransferCert: z.string().optional(),

  // Step 7: Parent Consent & Review
  consentAccuracy: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm that you understand this is a fictional demonstration.' }),
  }),
  consentTerms: z.literal(true, {
    errorMap: () => ({ message: 'Please accept the academic communication & privacy notice.' }),
  }),
});

export const STEP_FIELDS = {
  1: ['studentFirstName', 'studentLastName', 'dob', 'gender', 'motherTongue'],
  2: ['guardianName', 'relationship', 'guardianPhone', 'guardianEmail', 'alternatePhone'],
  3: ['addressLine', 'state', 'district', 'pinCode'],
  4: ['previousSchool', 'previousBoard', 'lastGradeCompleted', 'tcAvailable'],
  5: ['schoolId', 'academicYear', 'targetGrade', 'targetCurriculum', 'hscStream', 'paymentPlan'],
  6: ['docBirthCert', 'docAddressProof', 'docPreviousMarks', 'docTransferCert'],
  7: ['consentAccuracy', 'consentTerms'],
};

export const bookDemoSchema = z.object({
  parentName: z.string().trim().min(2, 'Parent or guardian name is required.'),
  phone: indianPhoneSchema,
  email: emailSchema,
  district: z.string().min(1, 'District is required.'),
  grade: z.string().min(1, 'Grade band is required.'),
  slot: z.string().min(1, 'Preferred IST slot is required.'),
  preferredLanguage: z.enum(['Tamil', 'English']),
});

export const callbackSchema = z.object({
  parentName: z.string().trim().min(2, 'Name is required.'),
  phone: indianPhoneSchema,
  preferredWindow: z.string().min(1, 'Select a callback window.'),
  language: z.enum(['Tamil', 'English']),
});

export const enquirySchema = z.object({
  parentName: z.string().trim().min(2, 'Name is required.'),
  email: emailSchema,
  phone: indianPhoneSchema,
  state: z.string().min(1, 'State is required.'),
  grade: z.string().min(1, 'Target grade is required.'),
  message: z.string().trim().min(10, 'Please enter at least 10 characters describing your enquiry.'),
});

export const counsellingSchema = z.object({
  parentName: z.string().trim().min(2, 'Name is required.'),
  phone: indianPhoneSchema,
  email: emailSchema,
  counsellingTopic: z.string().min(1, 'Select a counselling topic.'),
  preferredDate: z.string().min(1, 'Select a preferred date.'),
  preferredTimeIST: z.string().min(1, 'Select an IST time slot.'),
  language: z.enum(['Tamil', 'English']),
});

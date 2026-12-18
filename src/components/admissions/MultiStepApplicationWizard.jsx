import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  IndianRupee,
  MapPin,
  UploadCloud,
} from 'lucide-react';
import {
  admissionApplicationSchema,
  STEP_FIELDS,
} from '@/utils/admissionSchemas';
import {
  SOUTH_INDIA_STATES_META,
  REGIONAL_PROGRAMS_DATA,
  getFeeBandKeyForGrade,
} from '@/mockData/regionalDiscovery';
import { HSC_STREAMS_CONFIG } from '@/mockData/academicDiscovery';
import { formatINR } from '@/utils/formatters';
import { admissionsService } from '@/services/admissionsService';
import { useDemoAuth } from '@/context/DemoAuthContext';
import { ParentAccountStep } from '@/components/admissions/ParentAccountStep';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

const STEP_LABELS = [
  'School, Fees & Subjects',
  'Student Info',
  'Parent & Region',
  'Academics & Docs',
  'Review & Submit',
  'Confirmation',
];

const ALL_GRADES = ['LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];

const FEE_BAND_ROWS = [
  { key: 'kindergarten', label: 'LKG & UKG' },
  { key: 'primary', label: 'Classes 1 – 5' },
  { key: 'middle', label: 'Classes 6 – 8' },
  { key: 'secondary', label: 'Classes 9 – 10 (SSLC)' },
  { key: 'hsc', label: 'Classes 11 – 12 (HSC)' },
];

function getSubjectsForGrade(grade, hscStreamLabel) {
  if (grade === 'LKG' || grade === 'UKG') {
    return ['Tamil (Stories & Rhymes)', 'English Phonics', 'Early Numeracy & Shapes', 'Nature & Art'];
  }
  const num = Number(String(grade).replace(/\D/g, ''));
  if (num >= 1 && num <= 5) {
    return ['Tamil', 'English', 'Mathematics', 'Environmental Science (EVS)', 'Social & Culture'];
  }
  if (num >= 6 && num <= 8) {
    return ['Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'];
  }
  if (num >= 9 && num <= 10) {
    return ['Tamil (SSLC)', 'English (SSLC)', 'Mathematics', 'Science & Practicals', 'Social Science'];
  }
  const matchedStream = HSC_STREAMS_CONFIG.find((s) =>
    String(hscStreamLabel).startsWith(s.code)
  );
  return matchedStream?.coreSubjects || HSC_STREAMS_CONFIG[0].coreSubjects;
}

function FieldError({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
      {error.message}
    </p>
  );
}

function Label({ htmlFor, children, required = false }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-foreground">
      {children}
      {required && <span className="ml-0.5 text-destructive" aria-hidden="true">*</span>}
    </label>
  );
}

export function MultiStepApplicationWizard({ onTrackCreated, initialSchoolId = '' }) {
  const { parentAccount, enrollParent, logoutParent } = useDemoAuth();
  const availableSchools = REGIONAL_PROGRAMS_DATA.filter((s) => s.isAvailableDemo);
  const defaultSchoolId =
    availableSchools.find((s) => s.id === initialSchoolId)?.id || availableSchools[0]?.id || '';

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(admissionApplicationSchema),
    mode: 'onBlur',
    defaultValues: {
      schoolId: defaultSchoolId,
      academicYear: '2026–27',
      targetGrade: 'Class 6',
      targetCurriculum: 'TN State Board (Samacheer Kalvi)',
      hscStream: 'Group I: Bio-Mathematics',
      paymentPlan: 'annual',
      studentFirstName: '',
      studentLastName: '',
      dob: '',
      gender: 'Female',
      motherTongue: 'Tamil',
      guardianName: parentAccount ? `${parentAccount.firstName} ${parentAccount.lastName}`.trim() : '',
      relationship: 'Mother',
      guardianPhone: parentAccount?.phone || '',
      guardianEmail: parentAccount?.email || '',
      state: SOUTH_INDIA_STATES_META.some((s) => s.id === parentAccount?.state)
        ? parentAccount.state
        : 'Tamil Nadu',
      district: 'Chennai',
      previousSchool: '',
      previousBoard: 'TN State Board (Samacheer Kalvi)',
      lastGradeCompleted: 'Class 5',
      tcAvailable: 'Will Submit Before June',
      docBirthCert: '',
      docPreviousMarks: '',
      docTransferCert: '',
      consentAccuracy: false,
      consentTerms: false,
    },
  });

  useEffect(() => {
    if (parentAccount) {
      setValue('guardianName', `${parentAccount.firstName} ${parentAccount.lastName}`.trim());
      setValue('guardianEmail', parentAccount.email || '');
      if (parentAccount.phone) setValue('guardianPhone', parentAccount.phone);
      if (SOUTH_INDIA_STATES_META.some((s) => s.id === parentAccount.state)) {
        setValue('state', parentAccount.state);
      }
    }
  }, [parentAccount, setValue]);

  useEffect(() => {
    if (initialSchoolId && availableSchools.some((s) => s.id === initialSchoolId)) {
      setValue('schoolId', initialSchoolId);
    }
  }, [initialSchoolId, availableSchools, setValue]);

  const values = watch();
  const stateMeta =
    SOUTH_INDIA_STATES_META.find((s) => s.id === values.state) || SOUTH_INDIA_STATES_META[0];
  const selectedSchool =
    REGIONAL_PROGRAMS_DATA.find((s) => s.id === values.schoolId) || availableSchools[0];
  const activeFeeBandKey = getFeeBandKeyForGrade(values.targetGrade);
  const selectedSchoolFee = selectedSchool?.gradeFeesINR?.[activeFeeBandKey] || null;
  const isHigherSecondary =
    values.targetGrade === 'Class 11' || values.targetGrade === 'Class 12';
  const gradeSubjects = getSubjectsForGrade(values.targetGrade, values.hscStream);

  const handleNext = async () => {
    const fields = STEP_FIELDS[step];
    const valid = await trigger(fields);
    if (valid) {
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const handlePrev = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSimulatedFile = (fieldName, e) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue(fieldName, `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`, {
        shouldValidate: true,
      });
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    const res = await admissionsService.submitApplication(data);
    setSubmitting(false);
    setConfirmation(res.data);
    setStep(6);
  };

  const handleResetWizard = () => {
    reset();
    setConfirmation(null);
    setStep(1);
  };

  const handleAccountComplete = (data) => {
    enrollParent(data);
    setStep(1);
  };

  if (!parentAccount) {
    return <ParentAccountStep onComplete={handleAccountComplete} />;
  }

  const inputClass =
    'min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 py-2 text-sm text-foreground focus:border-secondary focus:outline-none';

  return (
    <Card className="p-6 sm:p-8">
      {/* Signed-in Parent Account Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-[#EAF6FF] px-4 py-2.5 text-xs">
        <span className="font-medium text-[#0F172A]">
          <strong>Parent / Guardian Account:</strong> {parentAccount.firstName}{' '}
          {parentAccount.lastName}{' '}
          {parentAccount.parentId && (
            <span className="mx-1 rounded bg-white px-1.5 py-0.5 font-mono font-bold text-primary">
              {parentAccount.parentId}
            </span>
          )}
          • {parentAccount.email} • {parentAccount.state}
        </span>
        <button
          type="button"
          onClick={logoutParent}
          className="cursor-pointer font-bold text-[#2563EB] hover:underline"
        >
          Switch Account
        </button>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-primary">
            Step {step} of 6: {STEP_LABELS[step - 1]}
          </span>
          <span className="text-xs font-semibold text-muted-foreground">
            {Math.round((step / 6) * 100)}% Complete
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>
        <div className="hidden grid-cols-6 gap-1 pt-1 lg:grid">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <div
                key={label}
                className={cn(
                  'truncate text-center text-[11px] font-semibold',
                  active && 'text-secondary',
                  done && 'text-success',
                  !active && !done && 'text-muted-foreground'
                )}
              >
                {num}. {label}
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* STEP 1: School, School Area, Grade, Subjects & Fee Structure */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="w-school" required>
                    Select School
                  </Label>
                  <select id="w-school" {...register('schoolId')} className={inputClass}>
                    {availableSchools.map((sch) => (
                      <option key={sch.id} value={sch.id}>
                        {sch.title} ({sch.area}, {sch.district})
                      </option>
                    ))}
                  </select>
                  <FieldError error={errors.schoolId} />
                </div>

                {/* Selected School Area, Fee Structure & Subjects Overview */}
                {selectedSchool && (
                  <div className="space-y-4 rounded-2xl border border-sky-200 bg-[#F4F8FF] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h3 className="font-display text-base font-bold text-[#0F172A]">
                          {selectedSchool.title}
                        </h3>
                        <p className="flex flex-wrap items-center gap-1.5 text-xs text-[#475569]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" />
                          <span>
                            <strong>School Area:</strong> {selectedSchool.area},{' '}
                            {selectedSchool.district}, {selectedSchool.state}
                          </span>
                        </p>
                      </div>
                      <Badge tone="primary">{selectedSchool.curriculum}</Badge>
                    </div>

                    {/* Grade-wise Fee Structure Grid */}
                    <div className="space-y-2 border-t border-sky-200/80 pt-3">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#194391]">
                        <IndianRupee className="h-3.5 w-3.5" />
                        School Fee Structure (Annual INR)
                      </p>
                      <div className="grid gap-2 sm:grid-cols-5">
                        {FEE_BAND_ROWS.map((row) => {
                          const fee = selectedSchool.gradeFeesINR?.[row.key];
                          const isCurrentBand = row.key === activeFeeBandKey;
                          return (
                            <div
                              key={row.key}
                              className={cn(
                                'rounded-xl border px-3 py-2 text-xs transition-colors',
                                isCurrentBand
                                  ? 'border-secondary bg-white ring-2 ring-secondary/15'
                                  : 'border-sky-200/70 bg-white/70'
                              )}
                            >
                              <p className="text-[11px] font-semibold text-muted-foreground">
                                {row.label}
                              </p>
                              <p className="mt-0.5 font-display text-sm font-bold text-primary">
                                {fee ? formatINR(fee) : '—'}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                      {selectedSchoolFee && (
                        <p className="text-xs font-semibold text-[#194391]">
                          Selected Grade ({values.targetGrade}) Tuition:{' '}
                          {formatINR(selectedSchoolFee)}/year (or 3 terms of{' '}
                          {formatINR(Math.round(selectedSchoolFee / 3))}/term)
                        </p>
                      )}
                    </div>

                    {/* Subjects Included for Selected Grade */}
                    <div className="space-y-2 border-t border-sky-200/80 pt-3">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#194391]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Subjects for {values.targetGrade} (Tamil-First Instruction)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {gradeSubjects.map((subj) => (
                          <span
                            key={subj}
                            className="rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A]"
                          >
                            {subj}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="w-tg" required>
                      Applying For Grade
                    </Label>
                    <select id="w-tg" {...register('targetGrade')} className={inputClass}>
                      {ALL_GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <FieldError error={errors.targetGrade} />
                  </div>
                  <div>
                    <Label htmlFor="w-ay" required>
                      Academic Year
                    </Label>
                    <select id="w-ay" {...register('academicYear')} className={inputClass}>
                      <option value="2026–27">2026–27 (June – March)</option>
                      <option value="2027–28">2027–28</option>
                    </select>
                    <FieldError error={errors.academicYear} />
                  </div>
                  <div>
                    <Label htmlFor="w-curr" required>
                      Target Curriculum
                    </Label>
                    <select id="w-curr" {...register('targetCurriculum')} className={inputClass}>
                      <option>TN State Board (Samacheer Kalvi)</option>
                      <option>CBSE (Planned Extensible Track)</option>
                    </select>
                    <FieldError error={errors.targetCurriculum} />
                  </div>
                  <div>
                    <Label htmlFor="w-plan" required>
                      Preferred INR Fee Plan
                    </Label>
                    <select id="w-plan" {...register('paymentPlan')} className={inputClass}>
                      <option value="annual">Annual Lump-Sum (INR)</option>
                      <option value="term">Term-Wise (3 Installments in INR)</option>
                    </select>
                    <FieldError error={errors.paymentPlan} />
                  </div>
                  {isHigherSecondary && (
                    <div className="sm:col-span-2">
                      <Label htmlFor="w-stream">Higher Secondary Stream &amp; Subjects (Classes 11–12)</Label>
                      <select id="w-stream" {...register('hscStream')} className={inputClass}>
                        {HSC_STREAMS_CONFIG.map((s) => (
                          <option key={s.id} value={`${s.code}: ${s.name}`}>
                            {s.code}: {s.name} ({s.coreSubjects.join(', ')})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Student Information */}
            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="w-fn" required>
                    Student First Name
                  </Label>
                  <input
                    id="w-fn"
                    {...register('studentFirstName')}
                    placeholder="e.g., Kavin"
                    className={inputClass}
                  />
                  <FieldError error={errors.studentFirstName} />
                </div>
                <div>
                  <Label htmlFor="w-ln" required>
                    Student Last Name
                  </Label>
                  <input
                    id="w-ln"
                    {...register('studentLastName')}
                    placeholder="e.g., Aravind"
                    className={inputClass}
                  />
                  <FieldError error={errors.studentLastName} />
                </div>
                <div>
                  <Label htmlFor="w-dob" required>
                    Date of Birth
                  </Label>
                  <input id="w-dob" type="date" {...register('dob')} className={inputClass} />
                  <FieldError error={errors.dob} />
                </div>
                <div>
                  <Label htmlFor="w-gender" required>
                    Gender
                  </Label>
                  <select id="w-gender" {...register('gender')} className={inputClass}>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                  <FieldError error={errors.gender} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="w-mt" required>
                    Primary / Mother Tongue
                  </Label>
                  <select id="w-mt" {...register('motherTongue')} className={inputClass}>
                    <option value="Tamil">Tamil (தமிழ்)</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Kannada">Kannada</option>
                    <option value="English">English</option>
                  </select>
                  <FieldError error={errors.motherTongue} />
                </div>
              </div>
            )}

            {/* STEP 3: Parent / Guardian & Region (No Residential Street Address) */}
            {step === 3 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="w-gn" required>
                    Parent / Guardian Full Name
                  </Label>
                  <input
                    id="w-gn"
                    {...register('guardianName')}
                    placeholder="e.g., Meenakshi S."
                    className={inputClass}
                  />
                  <FieldError error={errors.guardianName} />
                </div>
                <div>
                  <Label htmlFor="w-rel" required>
                    Relationship to Student
                  </Label>
                  <select id="w-rel" {...register('relationship')} className={inputClass}>
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                  </select>
                  <FieldError error={errors.relationship} />
                </div>
                <div>
                  <Label htmlFor="w-gp" required>
                    Indian Mobile Number (+91)
                  </Label>
                  <input
                    id="w-gp"
                    {...register('guardianPhone')}
                    placeholder="9840012345"
                    className={inputClass}
                  />
                  <FieldError error={errors.guardianPhone} />
                </div>
                <div>
                  <Label htmlFor="w-ge" required>
                    Email Address
                  </Label>
                  <input
                    id="w-ge"
                    type="email"
                    {...register('guardianEmail')}
                    placeholder="parent@example.com"
                    className={inputClass}
                  />
                  <FieldError error={errors.guardianEmail} />
                </div>
                <div>
                  <Label htmlFor="w-state" required>
                    State / Union Territory
                  </Label>
                  <select
                    id="w-state"
                    {...register('state')}
                    onChange={(e) => {
                      setValue('state', e.target.value, { shouldValidate: true });
                      const meta = SOUTH_INDIA_STATES_META.find((s) => s.id === e.target.value);
                      if (meta?.districts?.[0]) {
                        setValue('district', meta.districts[0], { shouldValidate: true });
                      }
                    }}
                    className={inputClass}
                  >
                    {SOUTH_INDIA_STATES_META.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id}
                      </option>
                    ))}
                  </select>
                  <FieldError error={errors.state} />
                </div>
                <div>
                  <Label htmlFor="w-dist" required>
                    District / City
                  </Label>
                  <select id="w-dist" {...register('district')} className={inputClass}>
                    {stateMeta.districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <FieldError error={errors.district} />
                </div>
              </div>
            )}

            {/* STEP 4: Previous Academics & Optional Documents */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="w-ps" required>
                      Previous School Name
                    </Label>
                    <input
                      id="w-ps"
                      {...register('previousSchool')}
                      placeholder="e.g., Vidyalaya or First Time Learner"
                      className={inputClass}
                    />
                    <FieldError error={errors.previousSchool} />
                  </div>
                  <div>
                    <Label htmlFor="w-pb" required>
                      Previous Curriculum / Board
                    </Label>
                    <select id="w-pb" {...register('previousBoard')} className={inputClass}>
                      <option>TN State Board (Samacheer Kalvi)</option>
                      <option>CBSE</option>
                      <option>ICSE</option>
                      <option>Matriculation</option>
                      <option>First Time Learner (LKG/UKG)</option>
                    </select>
                    <FieldError error={errors.previousBoard} />
                  </div>
                  <div>
                    <Label htmlFor="w-lg" required>
                      Last Completed Grade
                    </Label>
                    <select id="w-lg" {...register('lastGradeCompleted')} className={inputClass}>
                      <option>None (Entering LKG/UKG)</option>
                      {ALL_GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <FieldError error={errors.lastGradeCompleted} />
                  </div>
                  <div>
                    <Label htmlFor="w-tc" required>
                      Transfer Certificate (TC) Readiness
                    </Label>
                    <select id="w-tc" {...register('tcAvailable')} className={inputClass}>
                      <option value="Yes, Ready">Yes, Ready</option>
                      <option value="Will Submit Before June">Will Submit Before June</option>
                      <option value="Not Applicable (LKG/UKG/Class 1)">
                        Not Applicable (LKG/UKG/Class 1)
                      </option>
                    </select>
                    <FieldError error={errors.tcAvailable} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { name: 'docBirthCert', label: 'Birth Certificate (Optional)' },
                    { name: 'docPreviousMarks', label: 'Previous Marks Card (Optional)' },
                    { name: 'docTransferCert', label: 'Transfer Certificate (Optional)' },
                  ].map((doc) => (
                    <div
                      key={doc.name}
                      className="space-y-2 rounded-2xl border border-border bg-background p-4"
                    >
                      <Label htmlFor={`file-${doc.name}`}>{doc.label}</Label>
                      <label
                        htmlFor={`file-${doc.name}`}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        <UploadCloud className="h-4 w-4 text-secondary" />
                        Choose File
                      </label>
                      <input
                        id={`file-${doc.name}`}
                        type="file"
                        className="sr-only"
                        onChange={(e) => handleSimulatedFile(doc.name, e)}
                      />
                      {values[doc.name] && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-success">
                          <FileCheck2 className="h-4 w-4" />
                          {values[doc.name]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 5: Review & Consent */}
            {step === 5 && (
              <div className="space-y-6">
                <div className="grid gap-4 rounded-2xl border border-border bg-background p-5 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase text-muted-foreground">
                      School &amp; Area
                    </p>
                    <p className="font-semibold text-foreground">{selectedSchool?.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Area: {selectedSchool?.area}, {selectedSchool?.district},{' '}
                      {selectedSchool?.state}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-muted-foreground">
                      Grade, Subjects &amp; Fees
                    </p>
                    <p className="font-semibold text-foreground">
                      {values.targetGrade} • {values.targetCurriculum}
                    </p>
                    {selectedSchoolFee && (
                      <p className="mt-0.5 text-xs font-bold text-primary">
                        Fee: {formatINR(selectedSchoolFee)}/yr ({values.paymentPlan})
                      </p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      Subjects: {gradeSubjects.join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-muted-foreground">Student</p>
                    <p className="font-semibold text-foreground">
                      {values.studentFirstName} {values.studentLastName} ({values.gender})
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Mother Tongue: {values.motherTongue}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-muted-foreground">
                      Parent / Guardian
                    </p>
                    <p className="font-semibold text-foreground">
                      {values.guardianName} ({values.relationship})
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {values.guardianPhone} • {values.guardianEmail} • {values.district},{' '}
                      {values.state}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-foreground">
                    <input
                      type="checkbox"
                      {...register('consentAccuracy')}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <span>
                      I confirm that all student and guardian details provided in this application
                      are accurate.
                    </span>
                  </label>
                  <FieldError error={errors.consentAccuracy} />

                  <label className="flex cursor-pointer items-start gap-3 text-sm text-foreground">
                    <input
                      type="checkbox"
                      {...register('consentTerms')}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <span>
                      I agree to receive admission verification and Student Portal credential updates
                      at my registered email address.
                    </span>
                  </label>
                  <FieldError error={errors.consentTerms} />
                </div>
              </div>
            )}

            {/* STEP 6: Application Confirmation */}
            {step === 6 && confirmation && (
              <div className="space-y-5 py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <Badge tone="success">Application Submitted</Badge>
                <h3 className="font-display text-2xl font-extrabold text-foreground">
                  Reference ID: {confirmation.applicationId}
                </h3>
                <p className="mx-auto max-w-lg text-sm text-muted-foreground">
                  Submitted on <strong>{confirmation.submittedAtIST}</strong> for{' '}
                  <strong>{selectedSchool?.title}</strong> ({selectedSchool?.area},{' '}
                  {selectedSchool?.district}). Save this Reference ID to track your application.
                </p>
                <div className="mx-auto max-w-lg space-y-1.5 rounded-2xl border border-sky-200 bg-[#EAF6FF] p-4 text-left text-xs text-[#0F172A]">
                  <p className="font-display text-sm font-bold text-[#194391]">
                    Student Portal Credentials Dispatch
                  </p>
                  <p>
                    Once the school verifies your application, Student Login credentials (Username
                    &amp; Password) will be sent to the Parent&apos;s registered email:{' '}
                    <strong>{values.guardianEmail}</strong>
                  </p>
                  <p className="pt-1 text-[#475569]">
                    Student Username Preview:{' '}
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-[#194391]">
                      {(values.studentFirstName || 'student').toLowerCase().replace(/[^a-z0-9]/g, '')}
                      .{confirmation.applicationId.slice(-4).toLowerCase()}
                    </code>
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {onTrackCreated && (
                    <Button
                      variant="primary"
                      onClick={() => onTrackCreated(confirmation.applicationId)}
                    >
                      Track This Application
                    </Button>
                  )}
                  <Button variant="outline" onClick={handleResetWizard}>
                    Start New Application
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Controls (Steps 1–5) */}
        {step < 6 && (
          <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrev}
              disabled={step === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            {step < 5 ? (
              <Button type="button" variant="primary" onClick={handleNext}>
                Next Step
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" variant="accent" disabled={submitting}>
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </Button>
            )}
          </div>
        )}
      </form>
    </Card>
  );
}

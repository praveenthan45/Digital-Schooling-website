import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  ShieldAlert,
  FileCheck2,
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
import { ParentAccountStep } from '@/components/admissions/ParentAccountStep';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

const STEP_LABELS = [
  'Student Info',
  'Guardian Info',
  'Address & Region',
  'Previous Academics',
  'Grade & Curriculum',
  'Document Upload',
  'Consent & Review',
  'Confirmation',
];

const ALL_GRADES = ['LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];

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
  const availableSchools = REGIONAL_PROGRAMS_DATA.filter((s) => s.isAvailableDemo);
  const defaultSchoolId =
    availableSchools.find((s) => s.id === initialSchoolId)?.id || availableSchools[0]?.id || '';

  const [accountData, setAccountData] = useState(null);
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
      studentFirstName: '',
      studentLastName: '',
      dob: '',
      gender: 'Female',
      motherTongue: 'Tamil',
      guardianName: '',
      relationship: 'Mother',
      guardianPhone: '',
      guardianEmail: '',
      alternatePhone: '',
      addressLine: '',
      state: 'Tamil Nadu',
      district: 'Chennai',
      pinCode: '',
      previousSchool: '',
      previousBoard: 'TN State Board (Samacheer Kalvi)',
      lastGradeCompleted: 'Class 5',
      tcAvailable: 'Will Submit Before June',
      academicYear: '2026–27',
      schoolId: defaultSchoolId,
      targetGrade: 'Class 6',
      targetCurriculum: 'TN State Board (Samacheer Kalvi)',
      hscStream: 'Group I: Bio-Mathematics',
      paymentPlan: 'annual',
      docBirthCert: '',
      docAddressProof: '',
      docPreviousMarks: '',
      docTransferCert: '',
      consentAccuracy: false,
      consentTerms: false,
    },
  });

  const values = watch();
  const stateMeta =
    SOUTH_INDIA_STATES_META.find((s) => s.id === values.state) || SOUTH_INDIA_STATES_META[0];
  const selectedSchool =
    REGIONAL_PROGRAMS_DATA.find((s) => s.id === values.schoolId) || availableSchools[0];
  const selectedSchoolFee =
    selectedSchool?.gradeFeesINR?.[getFeeBandKeyForGrade(values.targetGrade)] || null;
  const isHigherSecondary =
    values.targetGrade === 'Class 11' || values.targetGrade === 'Class 12';

  const handleNext = async () => {
    const fields = STEP_FIELDS[step];
    const valid = await trigger(fields);
    if (valid) {
      setStep((s) => Math.min(7, s + 1));
    }
  };

  const handlePrev = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSimulatedFile = (fieldName, e) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue(fieldName, `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB - Demo)`, {
        shouldValidate: true,
      });
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    const res = await admissionsService.submitApplication(data);
    setSubmitting(false);
    setConfirmation(res.data);
    setStep(8);
  };

  const handleResetWizard = () => {
    reset();
    setConfirmation(null);
    setAccountData(null);
    setStep(1);
  };

  const handleAccountComplete = (data) => {
    setAccountData(data);
    setValue('guardianName', `${data.firstName} ${data.lastName}`.trim());
    setValue('guardianEmail', data.email);
    setValue('guardianPhone', data.phone);
    if (SOUTH_INDIA_STATES_META.some((s) => s.id === data.state)) {
      setValue('state', data.state);
    }
    setStep(1);
  };

  if (!accountData) {
    return <ParentAccountStep onComplete={handleAccountComplete} />;
  }

  const inputClass =
    'min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 py-2 text-sm text-foreground focus:border-secondary focus:outline-none';

  return (
    <Card className="p-6 sm:p-8">
      {/* Created Parent Account Summary Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-[#EAF6FF] px-4 py-2.5 text-xs">
        <span className="font-medium text-[#0F172A]">
          <strong>Parent/Guardian Account (Demo):</strong> {accountData.firstName}{' '}
          {accountData.lastName} • {accountData.email} • {accountData.state}
        </span>
        <button
          type="button"
          onClick={() => setAccountData(null)}
          className="cursor-pointer font-bold text-[#2563EB] hover:underline"
        >
          Edit Account
        </button>
      </div>
      {/* Safety & Fictional Demo Notice */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-accent-soft p-4 text-xs text-foreground">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div>
          <strong>Frontend Demonstration Only:</strong> Use fictional sample details when testing.
          Do not enter real children&apos;s personal data, Aadhaar numbers, or upload genuine
          identity documents. No data is permanently stored or transmitted to payment/email servers.
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-primary">
            Step {step} of 8: {STEP_LABELS[step - 1]}
          </span>
          <span className="text-xs font-semibold text-muted-foreground">
            {Math.round((step / 8) * 100)}% Complete
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${(step / 8) * 100}%` }}
          />
        </div>
        <div className="hidden grid-cols-8 gap-1 pt-1 lg:grid">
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
        {/* STEP 1: Student Information */}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="w-fn" required>Student First Name (Sample)</Label>
              <input id="w-fn" {...register('studentFirstName')} placeholder="e.g., Kavin" className={inputClass} />
              <FieldError error={errors.studentFirstName} />
            </div>
            <div>
              <Label htmlFor="w-ln" required>Student Last Name (Sample)</Label>
              <input id="w-ln" {...register('studentLastName')} placeholder="e.g., Aravind" className={inputClass} />
              <FieldError error={errors.studentLastName} />
            </div>
            <div>
              <Label htmlFor="w-dob" required>Date of Birth</Label>
              <input id="w-dob" type="date" {...register('dob')} className={inputClass} />
              <FieldError error={errors.dob} />
            </div>
            <div>
              <Label htmlFor="w-gender" required>Gender</Label>
              <select id="w-gender" {...register('gender')} className={inputClass}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
              <FieldError error={errors.gender} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="w-mt" required>Primary / Mother Tongue</Label>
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

        {/* STEP 2: Parent or Guardian Information */}
        {step === 2 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="w-gn" required>Parent / Guardian Full Name</Label>
              <input id="w-gn" {...register('guardianName')} placeholder="e.g., Meenakshi S." className={inputClass} />
              <FieldError error={errors.guardianName} />
            </div>
            <div>
              <Label htmlFor="w-rel" required>Relationship to Student</Label>
              <select id="w-rel" {...register('relationship')} className={inputClass}>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Legal Guardian">Legal Guardian</option>
              </select>
              <FieldError error={errors.relationship} />
            </div>
            <div>
              <Label htmlFor="w-gp" required>Indian Mobile Number (+91)</Label>
              <input id="w-gp" {...register('guardianPhone')} placeholder="9840012345" className={inputClass} />
              <FieldError error={errors.guardianPhone} />
            </div>
            <div>
              <Label htmlFor="w-ge" required>Email Address</Label>
              <input id="w-ge" type="email" {...register('guardianEmail')} placeholder="demo.parent@example.com" className={inputClass} />
              <FieldError error={errors.guardianEmail} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="w-ap">Alternate Indian Mobile (Optional)</Label>
              <input id="w-ap" {...register('alternatePhone')} placeholder="Optional 10-digit mobile" className={inputClass} />
              <FieldError error={errors.alternatePhone} />
            </div>
          </div>
        )}

        {/* STEP 3: Address & Regional Information */}
        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="w-addr" required>Residential Address Line (Sample)</Label>
              <input id="w-addr" {...register('addressLine')} placeholder="e.g., 14 South Mada Street, Mylapore" className={inputClass} />
              <FieldError error={errors.addressLine} />
            </div>
            <div>
              <Label htmlFor="w-state" required>State / Union Territory</Label>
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
                    {s.id} ({s.status})
                  </option>
                ))}
              </select>
              <FieldError error={errors.state} />
            </div>
            <div>
              <Label htmlFor="w-dist" required>District / City</Label>
              <select id="w-dist" {...register('district')} className={inputClass}>
                {stateMeta.districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <FieldError error={errors.district} />
            </div>
            <div>
              <Label htmlFor="w-pin" required>6-Digit Indian PIN Code</Label>
              <input id="w-pin" maxLength={6} {...register('pinCode')} placeholder="e.g., 600004" className={inputClass} />
              <FieldError error={errors.pinCode} />
            </div>
          </div>
        )}

        {/* STEP 4: Previous Academic Information */}
        {step === 4 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="w-ps" required>Previous School Name</Label>
              <input id="w-ps" {...register('previousSchool')} placeholder="e.g., Sample Vidyalaya or First Time Learner" className={inputClass} />
              <FieldError error={errors.previousSchool} />
            </div>
            <div>
              <Label htmlFor="w-pb" required>Previous Curriculum / Board</Label>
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
              <Label htmlFor="w-lg" required>Last Completed Grade</Label>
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
              <Label htmlFor="w-tc" required>Transfer Certificate (TC) Readiness</Label>
              <select id="w-tc" {...register('tcAvailable')} className={inputClass}>
                <option value="Yes, Ready">Yes, Ready</option>
                <option value="Will Submit Before June">Will Submit Before June</option>
                <option value="Not Applicable (LKG/UKG/Class 1)">Not Applicable (LKG/UKG/Class 1)</option>
              </select>
              <FieldError error={errors.tcAvailable} />
            </div>
          </div>
        )}

        {/* STEP 5: School, Grade & Curriculum Selection */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <Label htmlFor="w-school" required>Select School</Label>
              <select id="w-school" {...register('schoolId')} className={inputClass}>
                {availableSchools.map((sch) => (
                  <option key={sch.id} value={sch.id}>
                    {sch.title} ({sch.area}, {sch.district} – {sch.samplePin})
                  </option>
                ))}
              </select>
              <FieldError error={errors.schoolId} />
            </div>

            {selectedSchool && (
              <div className="rounded-2xl border border-sky-200 bg-[#EAF6FF] p-4 text-xs">
                <p className="font-display text-sm font-bold text-[#0F172A]">
                  {selectedSchool.title}
                </p>
                <p className="mt-1 text-[#475569]">
                  {selectedSchool.area}, {selectedSchool.district}, {selectedSchool.state} • PIN{' '}
                  {selectedSchool.samplePin} • {selectedSchool.curriculum} ({selectedSchool.teachingLanguage})
                </p>
                {selectedSchoolFee && (
                  <p className="mt-1.5 font-semibold text-[#194391]">
                    Annual Tuition for {values.targetGrade}: {formatINR(selectedSchoolFee)}/year
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="w-ay" required>Academic Year</Label>
              <select id="w-ay" {...register('academicYear')} className={inputClass}>
                <option value="2026–27">2026–27 (June – March)</option>
                <option value="2027–28 (Preview)">2027–28 (Preview)</option>
              </select>
              <FieldError error={errors.academicYear} />
            </div>
            <div>
              <Label htmlFor="w-tg" required>Applying For Grade</Label>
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
              <Label htmlFor="w-curr" required>Target Curriculum</Label>
              <select id="w-curr" {...register('targetCurriculum')} className={inputClass}>
                <option>TN State Board (Samacheer Kalvi)</option>
                <option>CBSE (Planned Extensible Track)</option>
              </select>
              <FieldError error={errors.targetCurriculum} />
            </div>
            <div>
              <Label htmlFor="w-plan" required>Preferred INR Fee Plan</Label>
              <select id="w-plan" {...register('paymentPlan')} className={inputClass}>
                <option value="annual">Annual Lump-Sum (INR)</option>
                <option value="term">Term-Wise (3 Installments in INR)</option>
              </select>
              <FieldError error={errors.paymentPlan} />
            </div>
            {isHigherSecondary && (
              <div className="sm:col-span-2">
                <Label htmlFor="w-stream">Higher Secondary Stream (Classes 11–12)</Label>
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

        {/* STEP 6: Simulated Document Upload Interface */}
        {step === 6 && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Attach placeholder/sample files (or click &quot;Use Sample Placeholder&quot;) to test
              the upload workflow. Files are not uploaded to any server.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { name: 'docBirthCert', label: 'Birth Certificate (Sample)', required: true, sample: 'sample-birth-cert.pdf' },
                { name: 'docAddressProof', label: 'Address Proof (Sample)', required: true, sample: 'sample-address-proof.pdf' },
                { name: 'docPreviousMarks', label: 'Previous Marks Card (Optional)', required: false, sample: 'sample-marks-card.pdf' },
                { name: 'docTransferCert', label: 'Transfer Certificate (Optional)', required: false, sample: 'sample-tc.pdf' },
              ].map((doc) => (
                <div key={doc.name} className="rounded-2xl border border-border bg-background p-4 space-y-2.5">
                  <Label htmlFor={`file-${doc.name}`} required={doc.required}>
                    {doc.label}
                  </Label>
                  <div className="flex flex-wrap items-center gap-2">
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
                    <button
                      type="button"
                      onClick={() =>
                        setValue(doc.name, `${doc.sample} (120 KB - Demo)`, { shouldValidate: true })
                      }
                      className="text-xs font-semibold text-secondary hover:underline"
                    >
                      Use Sample Placeholder
                    </button>
                  </div>
                  {values[doc.name] && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-success">
                      <FileCheck2 className="h-4 w-4" />
                      {values[doc.name]}
                    </p>
                  )}
                  <FieldError error={errors[doc.name]} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 7: Parent Consent & Application Review */}
        {step === 7 && (
          <div className="space-y-6">
            <div className="grid gap-4 rounded-2xl border border-border bg-background p-5 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground">Student</p>
                <p className="font-semibold text-foreground">
                  {values.studentFirstName} {values.studentLastName} ({values.gender})
                </p>
                <p className="text-xs text-muted-foreground">Mother Tongue: {values.motherTongue}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground">Parent / Guardian</p>
                <p className="font-semibold text-foreground">
                  {values.guardianName} ({values.relationship})
                </p>
                <p className="text-xs text-muted-foreground">
                  {values.guardianPhone} • {values.guardianEmail}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground">Region</p>
                <p className="font-semibold text-foreground">
                  {values.district}, {values.state} – {values.pinCode}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground">School &amp; Academic Selection</p>
                <p className="font-semibold text-foreground">
                  {selectedSchool?.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {values.targetGrade} • {values.targetCurriculum} • Year: {values.academicYear} ({values.paymentPlan})
                </p>
                {selectedSchoolFee && (
                  <p className="mt-0.5 text-xs font-bold text-primary">
                    School Fee for {values.targetGrade}: {formatINR(selectedSchoolFee)}/yr
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-3 text-sm text-foreground cursor-pointer">
                <input type="checkbox" {...register('consentAccuracy')} className="mt-1 h-4 w-4 accent-primary" />
                <span>
                  I confirm that this is a fictional demonstration submission and no real child&apos;s
                  sensitive identity records are being permanently stored.
                </span>
              </label>
              <FieldError error={errors.consentAccuracy} />

              <label className="flex items-start gap-3 text-sm text-foreground cursor-pointer">
                <input type="checkbox" {...register('consentTerms')} className="mt-1 h-4 w-4 accent-primary" />
                <span>
                  I agree to receive simulated academic onboarding status updates in the frontend
                  tracker (no live emails, OTPs, or payments are triggered).
                </span>
              </label>
              <FieldError error={errors.consentTerms} />
            </div>
          </div>
        )}

        {/* STEP 8: Application Confirmation */}
        {step === 8 && confirmation && (
          <div className="space-y-5 py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <Badge tone="success">Simulated Application Confirmed</Badge>
            <h3 className="font-display text-2xl font-extrabold text-foreground">
              Reference ID: {confirmation.applicationId}
            </h3>
            <p className="mx-auto max-w-lg text-sm text-muted-foreground">
              Submitted on <strong>{confirmation.submittedAtIST}</strong> for{' '}
              <strong>{selectedSchool?.title}</strong>. Save this Reference ID to track your
              application.
            </p>
            <div className="mx-auto max-w-lg rounded-2xl border border-sky-200 bg-[#EAF6FF] p-4 text-left text-xs text-[#0F172A] space-y-1.5">
              <p className="font-display text-sm font-bold text-[#194391]">
                Student Portal Credentials Dispatch (Simulated)
              </p>
              <p>
                Once the school verifies your application, Student Login credentials (Username
                &amp; Password) will be sent to the Parent&apos;s registered email:{' '}
                <strong>{values.guardianEmail}</strong>
              </p>
              <p className="pt-1 text-[#475569]">
                Preview Student Username:{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-[#194391]">
                  {(values.studentFirstName || 'student').toLowerCase().replace(/[^a-z0-9]/g, '')}.
                  {confirmation.applicationId.slice(-4).toLowerCase()}
                </code>{' '}
                • Temporary password delivered via school email (demo simulation only).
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
                Start New Demo Application
              </Button>
            </div>
          </div>
        )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Controls (Steps 1–7) */}
        {step < 8 && (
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

            {step < 7 ? (
              <Button type="button" variant="primary" onClick={handleNext}>
                Next Step
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" variant="accent" disabled={submitting}>
                {submitting ? 'Submitting Demo...' : 'Submit Demo Application'}
              </Button>
            )}
          </div>
        )}
      </form>
    </Card>
  );
}

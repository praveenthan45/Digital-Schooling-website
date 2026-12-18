import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { emailSchema, parentAccountSchema } from '@/utils/admissionSchemas';
import { cn } from '@/utils/cn';

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const COUNTRIES = [
  'INDIA',
  'SINGAPORE',
  'UNITED ARAB EMIRATES',
  'MALAYSIA',
  'UNITED STATES OF AMERICA',
  'UNITED KINGDOM',
  'CANADA',
  'AUSTRALIA',
];

const STATES_BY_COUNTRY = {
  INDIA: [
    'Tamil Nadu',
    'Kerala',
    'Karnataka',
    'Andhra Pradesh',
    'Telangana',
    'Puducherry',
    'Maharashtra',
    'Delhi',
    'Gujarat',
    'West Bengal',
  ],
};

function FieldLabel({ htmlFor, children, info }) {
  return (
    <div className="mb-1.5 flex items-center gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-bold text-[#0F172A]">
        {children}
      </label>
      {info && (
        <span
          title={info}
          aria-label={info}
          className="inline-flex h-4 w-4 cursor-help items-center justify-center rounded-full text-[#2563EB]"
        >
          <Info className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}

export function ParentAccountStep({ onComplete }) {
  const [mode, setMode] = useState('register'); // 'register' | 'signin'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  const {
    register: registerSignIn,
    handleSubmit: handleSignInSubmit,
    formState: { errors: signInErrors, isValid: isSignInValid },
  } = useForm({
    resolver: zodResolver(signInSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(parentAccountSchema),
    mode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      confirmEmail: '',
      password: '',
      confirmPassword: '',
      country: 'INDIA',
      state: '',
      phone: '',
      optInSms: false,
      contactPreference: 'Phone',
    },
  });

  const selectedCountry = watch('country');
  const availableStates = STATES_BY_COUNTRY[selectedCountry] || [
    'International / Outside India',
  ];

  const inputBase =
    'min-h-[46px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20';

  const onSubmit = (data) => {
    onComplete(data);
  };

  const onSignIn = (data) => {
    const namePart = data.email.split('@')[0].replace(/[._-]+/g, ' ');
    const formattedName =
      namePart
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || 'Parent Guardian';

    onComplete({
      firstName: formattedName.split(' ')[0],
      lastName: formattedName.split(' ').slice(1).join(' ') || 'Parent',
      email: data.email,
      phone: '+91 98400 12345',
      state: 'Tamil Nadu',
      country: 'INDIA',
      contactPreference: 'Email',
      signedInDemo: true,
    });
  };

  if (mode === 'signin') {
    return (
      <div className="rounded-3xl bg-[#EAF6FF] px-4 py-10 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.08)] sm:p-10">
          {/* Sign In Header */}
          <div className="space-y-2.5 text-center">
            <h3 className="font-display text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
              Sign in
            </h3>
            <p className="text-sm text-[#475569]">
              <span className="italic">Don&apos;t have an account?</span>{' '}
              <button
                type="button"
                onClick={() => {
                  setForgotNotice(false);
                  setMode('register');
                }}
                className="cursor-pointer font-bold italic text-[#2563EB] underline hover:text-[#194391]"
              >
                Create one
              </button>
            </p>
          </div>

          {/* Sign In Form */}
          <form onSubmit={handleSignInSubmit(onSignIn)} noValidate className="mt-8 space-y-5">
            <div>
              <FieldLabel htmlFor="signin-email">Email address</FieldLabel>
              <input
                id="signin-email"
                type="email"
                placeholder="Type email address..."
                {...registerSignIn('email')}
                className={cn(inputBase, signInErrors.email && 'border-red-600')}
              />
              {signInErrors.email && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {signInErrors.email.message}
                </p>
              )}
            </div>

            <div>
              <FieldLabel
                htmlFor="signin-password"
                info="Enter your registered parent account password (6+ characters)."
              >
                Password
              </FieldLabel>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showSignInPassword ? 'text' : 'password'}
                  placeholder="Type password..."
                  {...registerSignIn('password')}
                  className={cn(
                    inputBase,
                    'pr-11',
                    signInErrors.password && 'border-red-600'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowSignInPassword((prev) => !prev)}
                  aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-500 hover:text-slate-800"
                >
                  {showSignInPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {signInErrors.password && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {signInErrors.password.message}
                </p>
              )}
            </div>

            <div className="pt-2 text-center">
              <button
                type="submit"
                className={cn(
                  'mx-auto block w-full max-w-xs cursor-pointer rounded-full py-3.5 text-sm font-bold transition-all',
                  isSignInValid
                    ? 'bg-[#2563EB] text-white shadow-md hover:bg-[#194391]'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                )}
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={() => setForgotNotice((v) => !v)}
                className="mt-4 inline-block cursor-pointer text-sm font-medium text-[#2563EB] underline hover:text-[#194391]"
              >
                Forgot password
              </button>

              {forgotNotice && (
                <p className="mt-3 rounded-xl bg-sky-50 px-4 py-2.5 text-xs text-[#0F172A]">
                  Enter your registered parent email and password to sign in, or click{' '}
                  <strong>Create one</strong> to register a new Parent/Guardian account.
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-[#EAF6FF] px-4 py-10 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.08)] sm:p-10">
        {/* Header */}
        <div className="space-y-2.5 text-center">
          <h3 className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Let&apos;s get started!
          </h3>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[#475569]">
            Create an account for the Parent/Legal Guardian to begin your student&apos;s
            application. All fields are required.
          </p>
          <p className="text-sm text-[#475569]">
            <span className="italic">Already have an account?</span>{' '}
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="cursor-pointer font-bold text-[#2563EB] hover:underline"
            >
              Sign In
            </button>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
          {/* First & Last Name */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="pg-first-name">
                Parent/Legal Guardian first name
              </FieldLabel>
              <input
                id="pg-first-name"
                type="text"
                placeholder="Type first name..."
                {...register('firstName')}
                className={cn(inputBase, errors.firstName && 'border-red-600')}
              />
              {errors.firstName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div>
              <FieldLabel htmlFor="pg-last-name">
                Parent/Legal Guardian last name
              </FieldLabel>
              <input
                id="pg-last-name"
                type="text"
                placeholder="Type last name..."
                {...register('lastName')}
                className={cn(inputBase, errors.lastName && 'border-red-600')}
              />
              {errors.lastName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <FieldLabel htmlFor="pg-email">
              Parent/Legal Guardian email address
            </FieldLabel>
            <input
              id="pg-email"
              type="email"
              placeholder="Type email address..."
              {...register('email')}
              className={cn(inputBase, errors.email && 'border-red-600')}
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Confirm Email */}
          <div>
            <FieldLabel htmlFor="pg-confirm-email">Confirm Email Address</FieldLabel>
            <input
              id="pg-confirm-email"
              type="email"
              placeholder="Re-enter email address..."
              {...register('confirmEmail')}
              className={cn(inputBase, errors.confirmEmail && 'border-red-600')}
            />
            {errors.confirmEmail && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.confirmEmail.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <FieldLabel
              htmlFor="pg-password"
              info="Minimum 8 characters, including at least one letter and one number."
            >
              Password
            </FieldLabel>
            <div className="relative">
              <input
                id="pg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Type password..."
                {...register('password', {
                  onChange: () => {
                    if (getValues('confirmPassword')) {
                      trigger('confirmPassword');
                    }
                  },
                })}
                className={cn(inputBase, 'pr-11', errors.password && 'border-red-600')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password (supports copy & paste) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="pg-confirm-password" className="text-sm font-bold text-[#0F172A]">
                Confirm Password
              </label>
              <button
                type="button"
                onClick={() => {
                  const pw = getValues('password');
                  if (pw) {
                    setValue('confirmPassword', pw, { shouldValidate: true, shouldDirty: true });
                  }
                }}
                className="cursor-pointer text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Copy from Password
              </button>
            </div>
            <div className="relative">
              <input
                id="pg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Type or paste password..."
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData('text');
                  if (typeof pasted === 'string') {
                    e.preventDefault();
                    setValue('confirmPassword', pasted, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                }}
                {...register('confirmPassword')}
                className={cn(inputBase, 'pr-11', errors.confirmPassword && 'border-red-600')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-500 hover:text-slate-800"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Country */}
          <div>
            <FieldLabel htmlFor="pg-country">Parent/Legal Guardian country</FieldLabel>
            <select
              id="pg-country"
              {...register('country')}
              onChange={(e) => {
                setValue('country', e.target.value, { shouldValidate: true });
                setValue('state', '', { shouldValidate: true });
              }}
              className={cn(inputBase, 'font-medium uppercase')}
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* State */}
          <div>
            <FieldLabel htmlFor="pg-state">Parent/Legal Guardian state</FieldLabel>
            <select
              id="pg-state"
              {...register('state')}
              className={cn(inputBase, errors.state && 'border-red-600')}
            >
              <option value="">Select State</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.state && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.state.message}
              </p>
            )}
          </div>

          {/* Phone Number + Opt-in */}
          <div>
            <FieldLabel
              htmlFor="pg-phone"
              info="Enter a 10-digit Indian mobile number for IST admission updates."
            >
              Parent/Legal Guardian phone number
            </FieldLabel>
            <input
              id="pg-phone"
              type="tel"
              placeholder="+91 98400 12345"
              {...register('phone')}
              className={cn(inputBase, errors.phone && 'border-red-600')}
            />
            {errors.phone && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.phone.message}
              </p>
            )}

            <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#0F172A]">
              <input
                type="checkbox"
                {...register('optInSms')}
                className="h-4 w-4 rounded border-slate-300 accent-[#2563EB]"
              />
              <span>Opt in to receive text messages</span>
            </label>
          </div>

          {/* Contact Preference */}
          <div>
            <FieldLabel htmlFor="pg-contact-pref">Contact preference</FieldLabel>
            <select
              id="pg-contact-pref"
              {...register('contactPreference')}
              className={inputBase}
            >
              <option value="Phone">Phone</option>
              <option value="Email">Email</option>
              <option value="WhatsApp / SMS">WhatsApp / SMS</option>
            </select>
          </div>

          {/* Next Button */}
          <div className="pt-2">
            <button
              type="submit"
              className={cn(
                'w-full cursor-pointer rounded-full py-3.5 text-sm font-bold transition-all',
                isValid
                  ? 'bg-[#2563EB] text-white shadow-md hover:bg-[#194391]'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              )}
            >
              Next
            </button>
          </div>

          {/* Consent & Privacy Footer Text */}
          <div className="space-y-2.5 pt-2 text-[11px] leading-relaxed text-slate-500">
            <p>
              By checking the opt-in box above, you consent to receive SMS and mobile phone
              communications from KalviNet Academy for admissions and academic services. You can
              opt out at any time.
            </p>
            <p>
              By creating an account, you agree to our{' '}
              <Link to="/about/student-safety" className="font-semibold text-[#2563EB] underline">
                Terms of Use
              </Link>{' '}
              and{' '}
              <Link to="/about/student-safety" className="font-semibold text-[#2563EB] underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

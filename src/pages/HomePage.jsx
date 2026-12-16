import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowRight, Check, Quote } from 'lucide-react';
import heroStudentImg from '@/assets/images/hero-student.jpg';
import heroStudentWebp from '@/assets/images/hero-student.webp';
import heroStudentAvif from '@/assets/images/hero-student.avif';
import parentPartnerImg from '@/assets/images/parent-partner.jpg';
import parentPartnerWebp from '@/assets/images/parent-partner.webp';
import parentPartnerAvif from '@/assets/images/parent-partner.avif';
import teacherKavithaImg from '@/assets/images/teacher-kavitha.jpg';
import { PictureImage } from '@/components/ui/PictureImage';

import { brandConfig } from '@/config/brand.config';
import { GRADE_BANDS } from '@/mockData/programs';
import { FAQ_ITEMS } from '@/mockData/faqs';
import { PLACEHOLDER_TESTIMONIALS } from '@/mockData/homeSections';
import { SOUTH_INDIA_STATES_META } from '@/mockData/regionalDiscovery';
import { formatINR } from '@/utils/formatters';

import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Accordion } from '@/components/ui/Accordion';
import {
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from '@/components/ui/MotionPrimitives';

const SouthIndiaMapSection = lazy(() =>
  import('@/components/home/SouthIndiaMapSection').then((m) => ({
    default: m.SouthIndiaMapSection,
  }))
);

const STAGE_ROUTES = {
  foundation: '/academics/kindergarten',
  primary: '/academics/primary',
  middle: '/academics/middle',
  sslc: '/academics/secondary',
  hsc: '/academics/higher-secondary',
};

const ALL_GRADES = ['LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];

export function HomePage() {
  const navigate = useNavigate();
  const { openCounselling } = useOutletContext();
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');

  const handleHeroFind = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedRegion) params.set('district', selectedRegion);
    if (selectedGrade) params.set('grade', selectedGrade);
    navigate(`/schools?${params.toString()}`);
  };

  return (
    <div className="bg-background text-foreground">
      {/* 1. K12-Inspired Rounded Royal-Blue Hero Banner */}
      <section className="bg-[#EAF5FF] py-6 sm:py-10">
        <Container>
          <div className="relative overflow-hidden rounded-[28px] bg-[#0B3BD6] px-6 py-10 text-white shadow-[var(--shadow-lg)] sm:rounded-[36px] sm:px-12 sm:py-14 lg:px-16 lg:py-16">
            {/* Subtle geometric diagonal accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#1E50EA]/60"
            />

            {/* Floating "Let's talk" pill (top-right on desktop) */}
            <button
              type="button"
              onClick={openCounselling}
              className="relative z-10 mb-6 inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-2 pr-4 text-xs font-bold text-[#0F172A] shadow-md transition-transform hover:scale-[1.03] lg:absolute lg:right-8 lg:top-8 lg:z-20 lg:mb-0"
            >
              <img
                src={teacherKavithaImg}
                alt="Academic Counsellor"
                className="h-7 w-7 rounded-full object-cover object-top"
              />
              <span>Let&apos;s talk</span>
            </button>

            <div className="relative grid items-center gap-10 lg:grid-cols-12">
              {/* Left Column: Headline, Copy, Aligned Inline Finder & Trust Checks */}
              <div className="space-y-6 lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-200">
                  TAMIL-FIRST DIGITAL SCHOOL AT HOME • LKG TO CLASS 12
                </p>

                <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                  Quality Education for Grades LKG–12
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-sky-100 sm:text-lg">
                  With full-time Tamil Nadu Samacheer Kalvi online schooling and{' '}
                  <strong className="text-white">expert Tamil-medium instruction</strong>,{' '}
                  {brandConfig.name} gives South Indian students a calm, structured learning
                  experience from home.
                </p>

                {/* Aligned 3-Control Inline Finder Bar */}
                <form
                  onSubmit={handleHeroFind}
                  className="grid max-w-2xl grid-cols-1 gap-3 pt-1 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <label htmlFor="hero-grade" className="sr-only">
                      Select Grade
                    </label>
                    <select
                      id="hero-grade"
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="h-12 w-full rounded-xl bg-white px-4 py-0 text-sm font-medium leading-[48px] text-[#0F172A] shadow-xs focus:outline-none"
                    >
                      <option value="">Select Grade(s)</option>
                      {ALL_GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label htmlFor="hero-region" className="sr-only">
                      Select District or State
                    </label>
                    <select
                      id="hero-region"
                      value={selectedRegion}
                      onChange={(e) => setSelectedRegion(e.target.value)}
                      className="h-12 w-full rounded-xl bg-white px-4 py-0 text-sm font-medium leading-[48px] text-[#0F172A] shadow-xs focus:outline-none"
                    >
                      <option value="">Select District or State</option>
                      {SOUTH_INDIA_STATES_META[0].districts.map((d) => (
                        <option key={d} value={d}>
                          {d}, Tamil Nadu
                        </option>
                      ))}
                      <option value="Puducherry">Puducherry (Planned)</option>
                      <option value="Bengaluru">Bengaluru (Planned)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="inline-flex h-12 w-full items-center justify-center whitespace-nowrap rounded-full bg-[#FDE047] px-5 text-sm font-bold text-[#0F172A] shadow-sm transition-colors hover:bg-[#FACC15]"
                    >
                      Find a Program
                    </button>
                  </div>
                </form>

                {/* Aligned Checkmarks */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-medium text-sky-100">
                  <span className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    Tamil-First &amp; Flexible (IST)
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    TN Certified Educators
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    From {formatINR(24000)}/year
                  </span>
                </div>
              </div>

              {/* Right Column: Double-Circle Masked Student & Parent Photography */}
              <div className="relative mx-auto flex w-full max-w-[440px] items-center justify-center py-4 lg:col-span-5">
                <div className="relative flex items-center justify-center">
                  <div className="h-40 w-40 overflow-hidden rounded-full border-4 border-white/80 bg-sky-900 shadow-xl sm:h-56 sm:w-56 lg:h-60 lg:w-60">
                    <PictureImage
                      avifSrc={parentPartnerAvif}
                      webpSrc={parentPartnerWebp}
                      fallbackSrc={parentPartnerImg}
                      alt="South Indian parent and child learning together at home"
                      priority
                      width={600}
                      height={600}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="-ml-10 mt-12 h-36 w-36 overflow-hidden rounded-full border-4 border-white/90 bg-sky-800 shadow-2xl sm:-ml-14 sm:mt-16 sm:h-48 sm:w-48 lg:h-52 lg:w-52">
                    <PictureImage
                      avifSrc={heroStudentAvif}
                      webpSrc={heroStudentWebp}
                      fallbackSrc={heroStudentImg}
                      alt="Smiling South Indian student studying on a laptop"
                      priority
                      width={600}
                      height={600}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Academic Stages (Kindergarten to Higher Secondary) */}
      <section id="programs" className="border-b border-border bg-surface py-16 sm:py-20">
        <Container className="space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Academic Programs
              </p>
              <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
                Kindergarten Through Higher Secondary
              </h2>
              <p className="text-base text-muted-foreground">
                Structured Tamil Nadu State Board pathways from LKG to Class 12.
              </p>
            </div>
            <Link
              to="/programs"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-secondary hover:underline"
            >
              Compare all grade bands <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {GRADE_BANDS.map((band) => (
              <StaggerItem
                key={band.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-background p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-md)]"
              >
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                    {band.grades}
                  </p>
                  <h3 className="font-display text-lg font-bold text-foreground">{band.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{band.summary}</p>
                </div>
                <div className="mt-6 space-y-3 border-t border-border pt-4">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-muted-foreground">Tuition</span>
                    <span className="font-display text-sm font-bold text-foreground">
                      {formatINR(band.annualFeeINR)}/yr
                    </span>
                  </div>
                  <Link
                    to={STAGE_ROUTES[band.id] || `/programs?band=${band.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-secondary"
                  >
                    Explore stage <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 3. How Online Schooling Works */}
      <section className="border-b border-border bg-background py-16 sm:py-20">
        <Container className="space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                How It Works
              </p>
              <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
                Three Predictable Pillars Every School Day
              </h2>
            </div>
            <Link
              to="/how-it-works/online-classroom"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-secondary hover:underline"
            >
              See daily IST schedule <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface p-7 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                01 • Morning Live Classes (IST)
              </p>
              <h3 className="font-display text-xl font-bold text-foreground">
                Expert Tamil Instruction
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Students join small live cohorts with certified educators, digital whiteboards, and
                real-time concept checks in Tamil.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-7 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                02 • Afternoon Guided Practice
              </p>
              <h3 className="font-display text-xl font-bold text-foreground">
                Samacheer Kalvi Mastery
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Structured workbook exercises, virtual science labs, and moderated evening doubt
                clinics reinforce every chapter.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-7 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                03 • Parent &amp; Mentor Connect
              </p>
              <h3 className="font-display text-xl font-bold text-foreground">
                Transparent Progress
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Attendance, assignments, and Term I–III progress stay visible in the parent portal
                with regular PTM check-ins.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. K12-Style South India Interactive Map */}
      <section className="border-b border-border bg-surface py-14 sm:py-20">
        <Container>
          <Suspense fallback={<div className="h-96 rounded-3xl bg-muted/40" />}>
            <SouthIndiaMapSection />
          </Suspense>
        </Container>
      </section>

      {/* 5. Placeholder Family Stories & Top 4 FAQs */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <Container className="space-y-16">
          <RevealSection className="space-y-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                  Family Voices • Illustrative Placeholder Content
                </p>
                <h2 className="font-display text-3xl font-bold text-foreground">
                  What Families Value Most
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Sample placeholder quotes pending live cohort stories.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {PLACEHOLDER_TESTIMONIALS.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-background p-6 space-y-4"
                >
                  <div className="space-y-3">
                    <Quote className="h-5 w-5 text-secondary" />
                    <p className="text-sm leading-relaxed text-foreground">“{t.quote}”</p>
                  </div>
                  <div className="border-t border-border pt-3">
                    <p className="font-display text-sm font-bold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </RevealSection>

          <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                Frequently Asked Questions
              </h2>
              <Link
                to="/faqs"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-secondary hover:underline"
              >
                View all FAQs <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <Accordion items={FAQ_ITEMS.slice(0, 4)} />
          </div>
        </Container>
      </section>

      {/* 5. Final Admission Call-to-Action */}
      <section className="bg-primary py-16 text-on-primary sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Academic Year {brandConfig.academicYear} • LKG – Class 12
            </p>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
              Start Your Child’s Tamil-First Digital Schooling Journey
            </h2>
            <p className="text-base text-slate-200">
              Speak with an academic counsellor in Tamil or English, estimate INR tuition, or
              submit your 2026–27 application online.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Button variant="accent" size="lg" to="/admissions/apply" className="rounded-full px-7 whitespace-nowrap">
                Apply for 2026–27
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                to="/enroll"
                className="rounded-full border-white/30 bg-white/10 px-7 text-white whitespace-nowrap hover:bg-white/20"
              >
                Enroll Now
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

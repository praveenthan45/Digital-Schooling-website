import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GraduationCap,
  MapPin,
  MonitorPlay,
  ShieldCheck,
  Star,
  Users,
  Video,
} from 'lucide-react';
import heroStudentImg from '@/assets/images/hero-student.jpg';
import heroStudentWebp from '@/assets/images/hero-student.webp';
import heroStudentAvif from '@/assets/images/hero-student.avif';
import parentPartnerImg from '@/assets/images/parent-partner.jpg';
import parentPartnerWebp from '@/assets/images/parent-partner.webp';
import parentPartnerAvif from '@/assets/images/parent-partner.avif';
import teacherKavithaImg from '@/assets/images/teacher-kavitha.jpg';
import serviceLiveClassesImg from '@/assets/images/service-live-classes.jpg';
import serviceDoubtMentoringImg from '@/assets/images/service-doubt-mentoring.jpg';
import serviceParentSafetyImg from '@/assets/images/service-parent-safety.jpg';
import stageFoundationImg from '@/assets/images/stage-foundation-abc.jpg';
import stagePrimaryImg from '@/assets/images/stage-primary-books.jpg';
import stageMiddleImg from '@/assets/images/stage-middle-globe.jpg';
import stageSslcImg from '@/assets/images/stage-sslc-graduation.jpg';
import stageHscImg from '@/assets/images/stage-hsc-science.jpg';
import cartoonReadingBoyImg from '@/assets/images/cartoon-reading-boy.jpg';
import cartoonScienceGirlImg from '@/assets/images/cartoon-science-girl.jpg';
import cartoonOwlBooksImg from '@/assets/images/cartoon-owl-books.jpg';
import { PictureImage } from '@/components/ui/PictureImage';

import { brandConfig } from '@/config/brand.config';
import { GRADE_BANDS } from '@/mockData/programs';
import { FAQ_ITEMS } from '@/mockData/faqs';
import { SOUTH_INDIA_STATES_META } from '@/mockData/regionalDiscovery';

import { Container } from '@/components/ui/Container';
import { Accordion } from '@/components/ui/Accordion';
import { InteractiveLmsShowcase } from '@/components/home/InteractiveLmsShowcase';
import { FamilyStoriesSpotlight } from '@/components/home/FamilyStoriesSpotlight';
import {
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

const STAGE_VISUALS = {
  foundation: {
    img: stageFoundationImg,
    alt: 'Colorful ABC learning blocks for LKG and UKG',
    badgeClass: 'bg-sky-50 text-sky-700 border border-sky-200/70',
    tintClass: 'bg-sky-50/50',
    shortDesc: 'Joyful, story-driven early learning in Tamil with phonics, numeracy, and motor skills.',
  },
  primary: {
    img: stagePrimaryImg,
    alt: 'Stacked textbooks and colored pencils for Primary School',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
    tintClass: 'bg-emerald-50/50',
    shortDesc: 'Strong conceptual foundations in Tamil, English, Maths, and EVS with interactive labs.',
  },
  middle: {
    img: stageMiddleImg,
    alt: 'Classroom globe and book for Middle School',
    badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200/70',
    tintClass: 'bg-amber-50/50',
    shortDesc: 'Structured Science, Algebra, History, and Coding taught in Tamil with English fluency.',
  },
  sslc: {
    img: stageSslcImg,
    alt: 'Graduation cap and scroll for SSLC High School',
    badgeClass: 'bg-cyan-50 text-cyan-700 border border-cyan-200/70',
    tintClass: 'bg-cyan-50/50',
    shortDesc: 'Focused Class 10 SSLC Public Exam preparation with model tests and 1:1 doubt clinics.',
  },
  hsc: {
    img: stageHscImg,
    alt: 'Textbooks and atom model for Higher Secondary HSC',
    badgeClass: 'bg-indigo-50 text-indigo-700 border border-indigo-200/70',
    tintClass: 'bg-indigo-50/50',
    shortDesc: 'Specialized Class 11 & 12 HSC streams with State Board mastery and NEET/JEE prep.',
  },
};

const ALL_GRADES = ['LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];

const CORE_SERVICES = [
  {
    icon: Video,
    title: 'Live Tamil-First Classes',
    desc: 'Interactive live classes led by TN TET & B.Ed. certified faculty using Tamil Nadu Samacheer Kalvi textbooks.',
    to: '/how-it-works/online-classroom',
    img: serviceLiveClassesImg,
    imgAlt: 'South Indian student attending live online Tamil-first class on a laptop',
    imgPosClass: 'object-[82%_22%]',
    isIconIllustration: false,
    accentWash: 'from-[#EAF5FF]/50 via-[#EAF2FF]/80 to-[#DCEBFF]',
  },
  {
    icon: Users,
    title: 'Doubt Clinics & Mentoring',
    desc: 'Attention-guided practice, small group Tamil doubt clarification, and 1-on-1 academic check-ins before term exams.',
    to: '/services/doubt-clearing',
    img: serviceDoubtMentoringImg,
    imgAlt: 'South Indian educator guiding a student during a doubt-clearing session',
    imgPosClass: 'object-[55%_20%]',
    isIconIllustration: false,
    accentWash: 'from-[#EFF4FF]/50 via-[#EAEFFF]/80 to-[#E0E7FF]',
  },
  {
    icon: ShieldCheck,
    title: 'Parent Progress & Safety',
    desc: 'Verified classrooms, 20-20-20 care breaks, weekly attendance summaries, and transparent INR fee reports.',
    to: '/about/student-safety',
    img: serviceParentSafetyImg,
    imgAlt: 'Verified digital classroom safety shield icon',
    imgPosClass: 'object-center',
    isIconIllustration: true,
    accentWash: 'from-[#EAF5FF]/50 via-[#E6F4FE]/80 to-[#D7EEFD]',
  },
];

const FEATURE_PILLS = [
  {
    id: 'personalized',
    title: 'Personalized Learning',
    icon: Star,
    badgeBg: 'bg-amber-400 text-[#0F172A]',
    to: '/how-it-works/personalized-learning',
    detail: 'Chapter-level Tamil revision clips and tailored practice keep every learner on track.',
  },
  {
    id: 'pace',
    title: 'Your Space, Your Pace',
    icon: MapPin,
    badgeBg: 'bg-[#2563EB] text-white',
    to: '/about/why-choose-us',
    detail: 'Learn calmly from home with zero bus commute and low-bandwidth 4G compatibility.',
  },
  {
    id: 'live',
    title: 'Scheduled Live Classes',
    icon: MonitorPlay,
    badgeBg: 'bg-sky-500 text-white',
    to: '/how-it-works/online-classroom',
    detail: 'Predictable morning IST cohorts with TN TET & B.Ed. certified faculty.',
  },
  {
    id: 'board',
    title: 'SSLC & HSC Readiness',
    icon: GraduationCap,
    badgeBg: 'bg-primary text-white',
    to: '/academics/curriculum',
    detail: 'Samacheer Kalvi quarterly, half-yearly, and board mock test preparation.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { openCounselling } = useOutletContext();
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [activePillId, setActivePillId] = useState('personalized');
  const activePill = FEATURE_PILLS.find((p) => p.id === activePillId) || FEATURE_PILLS[0];

  const handleHeroFind = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedRegion) params.set('district', selectedRegion);
    if (selectedGrade) params.set('grade', selectedGrade);
    navigate(`/schools?${params.toString()}`);
  };

  return (
    <div className="bg-background text-foreground">
      {/* 1. Simple Hero Banner: What We Do (1 Sentence) + Image + Program Finder */}
      <section className="bg-[#EAF5FF] py-6 sm:py-10">
        <Container>
          <div className="relative overflow-hidden rounded-[28px] bg-primary px-6 py-10 text-white shadow-[var(--shadow-lg)] sm:rounded-[36px] sm:px-12 sm:py-14 lg:px-16 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#2453A8]/60"
            />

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
              <div className="space-y-6 lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-200">
                  TAMIL-FIRST DIGITAL SCHOOL • LKG TO CLASS 12
                </p>

                <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                  Quality Education for Grades LKG–12
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-sky-100 sm:text-lg">
                  {brandConfig.name} delivers live, Tamil-medium Samacheer Kalvi schooling from home
                  for South Indian students from LKG through Class 12.
                </p>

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
                    Small Live Cohorts
                  </span>
                </div>
              </div>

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

      {/* 2. What Services We Offer & Who We Serve (LKG–Class 12) */}
      <section id="programs" className="border-b border-border bg-surface py-16 sm:py-20">
        <Container className="space-y-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Our Services &amp; Who We Serve
              </p>
              <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
                Complete Digital Schooling for South Indian Families
              </h2>
              <p className="text-base text-muted-foreground">
                Structured Tamil Nadu State Board (Samacheer Kalvi) schooling and academic support
                for students from LKG to Class 12 and their parents.
              </p>
            </div>
            <div className="flex items-end gap-4">
              <img
                src={cartoonReadingBoyImg}
                alt="Cartoon South Indian student reading a storybook"
                loading="lazy"
                className="hidden h-24 w-24 shrink-0 object-contain mix-blend-multiply md:block"
              />
              <Link
                to="/services"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-secondary hover:underline"
              >
                Explore all services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* What Services We Provide */}
          <div className="grid gap-6 lg:grid-cols-3">
            {CORE_SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="group flex flex-col justify-between overflow-hidden rounded-[22px] border border-border/80 bg-white shadow-[var(--shadow-sm)] transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/30 hover:shadow-[var(--shadow-md)] sm:flex-row lg:flex-col xl:min-h-[248px] xl:flex-row"
                >
                  <div className="flex flex-1 flex-col justify-between p-5 sm:w-[54%] sm:p-6 sm:pr-2 lg:w-full lg:p-5 xl:w-[52%] xl:p-6 xl:pr-2">
                    <div className="space-y-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FF] text-secondary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-lg font-bold leading-snug text-primary">
                        {srv.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                        {srv.desc}
                      </p>
                    </div>

                    <Link
                      to={srv.to}
                      className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#EAF2FF] px-4 py-1.5 text-xs font-semibold text-secondary transition-colors hover:bg-secondary hover:text-white"
                    >
                      Learn More
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Visual container: separate flex column so text NEVER overlaps image */}
                  <div className="relative flex h-48 w-full shrink-0 items-end justify-end overflow-hidden bg-white sm:h-auto sm:w-[46%] lg:h-48 lg:w-full xl:h-auto xl:w-[48%]">
                    <img
                      src={srv.img}
                      alt={srv.imgAlt}
                      loading="lazy"
                      className="max-h-full w-auto max-w-full object-contain object-right-bottom transition-transform duration-300 group-hover:scale-[1.03]"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, transparent 0%, black 12%, black 100%), linear-gradient(to right, transparent 0%, black 8%, black 100%)',
                        maskComposite: 'intersect',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, transparent 0%, black 12%, black 100%), linear-gradient(to right, transparent 0%, black 8%, black 100%)',
                        WebkitMaskComposite: 'source-in',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Who We Serve: Grade Stages */}
          <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {GRADE_BANDS.map((band) => {
              const visual = STAGE_VISUALS[band.id] || STAGE_VISUALS.foundation;
              return (
                <StaggerItem
                  key={band.id}
                  className="group flex flex-col justify-between rounded-[22px] border border-border/80 bg-white p-5 shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/30 hover:shadow-[var(--shadow-md)]"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${visual.badgeClass}`}
                    >
                      {band.grades}
                    </span>
                    <h3 className="mt-3 font-display text-[16px] font-bold leading-snug text-primary">
                      {band.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {visual.shortDesc}
                    </p>
                  </div>

                  <div className="mt-5">
                    <div
                      className={`flex h-28 items-center justify-center rounded-2xl ${visual.tintClass} p-3`}
                    >
                      <img
                        src={visual.img}
                        alt={visual.alt}
                        loading="lazy"
                        className="h-24 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3.5 text-xs font-semibold">
                      <Link
                        to={STAGE_ROUTES[band.id] || `/programs?band=${band.id}`}
                        className="inline-flex items-center gap-1 text-secondary hover:underline"
                      >
                        Explore stage <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <span className="text-border" aria-hidden="true">
                        |
                      </span>
                      <Link
                        to="/admissions/fees"
                        className="text-primary/80 transition-colors hover:text-secondary hover:underline"
                      >
                        View fees
                      </Link>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </Container>
      </section>

      {/* 3. Interactive "Online Learning That Helps Students Succeed" + 4 Feature Pills */}
      <section className="border-b border-border bg-background py-16 sm:py-20">
        <Container className="space-y-12">
          <InteractiveLmsShowcase />

          {/* 4 Interactive Feature Pills */}
          <div className="space-y-4 pt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURE_PILLS.map((pill) => {
                const Icon = pill.icon;
                const selected = activePillId === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setActivePillId(pill.id)}
                    className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                      selected
                        ? 'border-secondary bg-white shadow-md ring-2 ring-secondary/15'
                        : 'border-border bg-[#F4F7FB] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${pill.badgeBg}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-sm font-bold leading-snug text-foreground">
                      {pill.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-[#F4F7FB] px-5 py-3.5 text-sm">
              <div className="flex items-center gap-3">
                <img
                  src={cartoonScienceGirlImg}
                  alt="Cartoon South Indian schoolgirl holding a globe"
                  loading="lazy"
                  className="hidden h-14 w-14 shrink-0 object-contain mix-blend-multiply sm:block"
                />
                <p className="text-foreground">
                  <strong>{activePill.title}:</strong> {activePill.detail}
                </p>
              </div>
              <Link
                to={activePill.to}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-secondary hover:underline"
              >
                Learn more <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Interactive Family Stories Spotlight */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <Container>
          <FamilyStoriesSpotlight />
        </Container>
      </section>

      {/* 5. South India Interactive Map */}
      <section className="border-b border-border bg-background py-14 sm:py-20">
        <Container>
          <Suspense fallback={<div className="h-96 rounded-3xl bg-muted/40" />}>
            <SouthIndiaMapSection />
          </Suspense>
        </Container>
      </section>

      {/* 6. Soft-Rounded FAQ Card */}
      <section className="bg-surface py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-5xl space-y-6 rounded-3xl bg-[#F4F7FB] p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <img
                  src={cartoonOwlBooksImg}
                  alt="Cartoon academic owl mascot on books"
                  loading="lazy"
                  className="hidden h-16 w-16 shrink-0 object-contain mix-blend-multiply sm:block"
                />
                <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                  What Parents Want to Know About Online School
                </h2>
              </div>
              <Link
                to="/faqs"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-secondary hover:underline"
              >
                View all FAQs <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <Accordion items={FAQ_ITEMS.slice(0, 4)} defaultOpenFirst={false} />
          </div>
        </Container>
      </section>

      {/* 7. Two-Card "We're Here to Help" & "Take the Next Step" Strip */}
      <section className="bg-[#EAF5FF] py-14 sm:py-16">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Card 1: We're Here to Help */}
            <div className="flex items-center justify-between gap-6 rounded-3xl bg-white p-7 shadow-[0_12px_30px_-10px_rgba(15,23,42,0.08)] sm:p-8">
              <div className="space-y-3">
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  We&apos;re Here to Help
                </h2>
                <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Have questions about Tamil-first classes or grade placement? Our Chennai support
                  team is ready to help.
                </p>
                <Link
                  to="/about/contact"
                  className="inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline"
                >
                  Contact Us <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <svg
                viewBox="0 0 80 72"
                aria-hidden="true"
                className="hidden h-20 w-20 shrink-0 sm:block"
              >
                <path
                  d="M8 10 h44 v32 H26 l-12 10 v-10 H8 z"
                  fill="#0B3BD6"
                  rx="4"
                />
                <path
                  d="M28 24 h44 v32 H58 v10 l-12 -10 H28 z"
                  fill="#60C5FF"
                />
              </svg>
            </div>

            {/* Card 2: Take the Next Step */}
            <div className="flex items-center justify-between gap-6 rounded-3xl bg-white p-7 shadow-[0_12px_30px_-10px_rgba(15,23,42,0.08)] sm:p-8">
              <div className="space-y-3">
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  Take the Next Step
                </h2>
                <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Ready to sign up? Create a Parent/Guardian account and welcome your family to{' '}
                  {brandConfig.name}.
                </p>
                <Link
                  to="/enroll"
                  className="inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline"
                >
                  Enroll Now <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <svg
                viewBox="0 0 76 80"
                aria-hidden="true"
                className="hidden h-20 w-20 shrink-0 sm:block"
              >
                <path
                  d="M14 8 h34 l14 14 v48 H14 z"
                  fill="#86EFAC"
                />
                <circle cx="52" cy="54" r="16" fill="#FFFFFF" />
                <circle cx="52" cy="54" r="13" fill="#16A34A" />
                <path
                  d="M46 54 l4 4 l8 -8"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

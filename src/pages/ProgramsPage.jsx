import { useSearchParams, useOutletContext } from 'react-router-dom';
import { Clock, CheckCircle2, BookOpen, ArrowRight } from 'lucide-react';
import { GRADE_BANDS, SAMPLE_IST_TIMETABLE } from '@/mockData/programs';
import { formatINR } from '@/utils/formatters';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CourseComparison } from '@/components/academics/CourseComparison';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { PageHeroMedia } from '@/components/ui/PageHeroMedia';
import heroProgramsJpg from '@/assets/images/hero-science-boy.jpg';
import heroProgramsWebp from '@/assets/images/hero-science-boy.webp';

export function ProgramsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openCounselling } = useOutletContext();
  const paramBand = searchParams.get('band');
  const activeBand = GRADE_BANDS.find((b) => b.id === paramBand) || GRADE_BANDS[0];

  const handleSelectBand = (id) => {
    setSearchParams({ band: id });
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Academics', path: '/programs' }, { label: 'All Programs (LKG–12)' }]} />
      <div className="py-12 sm:py-16">
      <Container className="space-y-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Academic Programs"
              title="Complete Digital Schooling: LKG, UKG & Classes 1–12"
              subtitle="Select a grade band below to view Samacheer Kalvi subjects, Tamil-first teaching methodology, IST class timings, and annual INR tuition."
            />
          </div>
          <PageHeroMedia
            webpSrc={heroProgramsWebp}
            fallbackSrc={heroProgramsJpg}
            alt="South Indian middle-school student listening to an online science lesson with headphones"
          />
        </div>

        {/* Interactive Grade Band Tabs */}
        <div
          role="tablist"
          aria-label="Academic Grade Bands"
          className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-2"
        >
          {GRADE_BANDS.map((band) => {
            const active = band.id === activeBand.id;
            return (
              <button
                key={band.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => handleSelectBand(band.id)}
                className={cn(
                  'min-h-[44px] flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
                  active
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <div>{band.title}</div>
                <div className={cn('text-xs', active ? 'text-indigo-100' : 'text-muted-foreground')}>
                  {band.grades}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Band Details */}
        <div className="grid gap-8 lg:grid-cols-12">
          <Card className="space-y-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <Badge tone="secondary">{activeBand.board}</Badge>
                <h2 className="mt-2 font-display text-2xl font-bold text-foreground">
                  {activeBand.title} ({activeBand.grades})
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Annual Tuition</p>
                <p className="font-display text-2xl font-extrabold text-primary">
                  {formatINR(activeBand.annualFeeINR)}/yr
                </p>
              </div>
            </div>

            <p className="text-base leading-relaxed text-muted-foreground">{activeBand.summary}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Primary Teaching Language
                </p>
                <p className="mt-1 font-semibold text-foreground">{activeBand.teachingLanguage}</p>
              </div>
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Live Schedule Window
                </p>
                <p className="mt-1 font-semibold text-foreground">{activeBand.istHours}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-foreground">Key Program Highlights</h3>
              <ul className="space-y-2.5">
                {activeBand.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-foreground">Core Subjects</h3>
              <div className="flex flex-wrap gap-2">
                {activeBand.subjects.map((sub) => (
                  <Badge key={sub} tone="neutral">
                    <BookOpen className="h-3.5 w-3.5" />
                    {sub}
                  </Badge>
                ))}
              </div>
            </div>

            {activeBand.streams && (
              <div className="space-y-3 pt-2">
                <h3 className="font-display text-lg font-bold text-foreground">
                  HSC Class 11 & 12 Specialized Streams
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeBand.streams.map((stream) => (
                    <div key={stream.name} className="rounded-xl border border-border bg-muted/30 p-4">
                      <p className="font-display text-sm font-bold text-primary">{stream.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{stream.subjects}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Sidebar CTA & Sample IST Timetable */}
          <div className="space-y-6 lg:col-span-4">
            <Card className="space-y-4 border-primary/20 bg-primary-soft/40">
              <h3 className="font-display text-lg font-bold text-foreground">
                Enroll in {activeBand.grades}
              </h3>
              <p className="text-sm text-muted-foreground">
                Age Range: <strong>{activeBand.ageRange}</strong>. Term-wise and monthly UPI/EMI
                payment plans available.
              </p>
              <Button variant="accent" className="w-full" to="/admissions">
                Proceed to Admissions
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" className="w-full" onClick={openCounselling}>
                Talk to Tamil Counsellor
              </Button>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <h3 className="font-display text-lg font-bold text-foreground">
                  Sample Daily IST Schedule
                </h3>
              </div>
              <div className="space-y-2.5">
                {SAMPLE_IST_TIMETABLE.map((slot) => (
                  <div
                    key={slot.time}
                    className="rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs"
                  >
                    <p className="font-semibold text-primary">{slot.time}</p>
                    <p className="mt-0.5 text-foreground">{slot.activity}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <section className="border-t border-border pt-12">
          <CourseComparison />
        </section>
      </Container>
      </div>
    </div>
  );
}

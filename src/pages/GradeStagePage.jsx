import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  ArrowRight,
  GraduationCap,
  Info,
  ClipboardCheck,
  Languages,
} from 'lucide-react';
import { DEMONSTRATION_NOTICE } from '@/mockData/academicDiscovery';
import { academicService } from '@/services/academicService';
import { useMockQuery } from '@/hooks/useMockQuery';
import { formatINR } from '@/utils/formatters';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PictureImage } from '@/components/ui/PictureImage';
import { DownloadableResources } from '@/components/academics/DownloadableResources';
import { cn } from '@/utils/cn';

export function GradeStagePage({ bandId }) {
  const { data: pkg, loading } = useMockQuery(
    () => academicService.getStagePackage(bandId),
    [bandId]
  );

  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedStreamId, setSelectedStreamId] = useState('bio-maths');

  if (loading || !pkg) {
    return (
      <Container className="py-16">
        <div className="h-64 animate-pulse rounded-2xl bg-muted/60" />
      </Container>
    );
  }

  const { band, details, timetable, teachers, hscStreams } = pkg;
  const activeGrade =
    selectedGrade && details.gradesList.includes(selectedGrade)
      ? selectedGrade
      : details.gradesList[0];

  const activeStream =
    hscStreams?.find((s) => s.id === selectedStreamId) || hscStreams?.[0];

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Academics', path: '/programs' },
          { label: `${band.title} (${band.grades})` },
        ]}
      />

      <div className="py-12 sm:py-16">
        <Container className="space-y-14">
          {/* 1. Introduction + 2. Grade Selection */}
          <section className="grid gap-8 border-b border-border pb-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="secondary">{band.board}</Badge>
                <Badge tone="primary">Primary Instruction: Tamil</Badge>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl lg:text-5xl">
                {band.title} ({band.grades})
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                {band.summary}
              </p>

              {/* Instruction Language & Demo Notice */}
              <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <span>{DEMONSTRATION_NOTICE}</span>
              </div>

              {/* 2. Interactive Grade Selector */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Select Grade in This Stage
                </p>
                <div className="flex flex-wrap gap-2">
                  {details.gradesList.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGrade(g)}
                      className={cn(
                        'min-h-[40px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors',
                        activeGrade === g
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-border bg-surface text-foreground hover:bg-muted'
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Stage Snapshot & Primary CTA */}
            <Card className="flex flex-col justify-between space-y-5 border-primary/20 lg:col-span-4">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                  Selected Grade: {activeGrade}
                </p>
                <div className="flex justify-between border-b border-border pb-2 text-sm">
                  <span className="text-muted-foreground">Age Group</span>
                  <span className="font-semibold text-foreground">{band.ageRange}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2 text-sm">
                  <span className="text-muted-foreground">IST Window</span>
                  <span className="font-semibold text-foreground">{band.istHours}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Annual Tuition</span>
                  <span className="font-display text-lg font-extrabold text-primary">
                    {formatINR(band.annualFeeINR)}/yr
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Button variant="accent" className="w-full" to="/admissions/apply">
                  Apply for {activeGrade}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" className="w-full" to="/admissions/book-demo">
                  Book a Free Demo
                </Button>
              </div>
            </Card>
          </section>

          {/* 3. Learning Objectives & 4. Subject List (+ Configurable HSC Streams) */}
          <section className="grid gap-8 lg:grid-cols-12">
            <Card className="space-y-4 lg:col-span-6">
              <h2 className="font-display text-xl font-bold text-foreground">
                Learning Objectives ({activeGrade})
              </h2>
              <ul className="space-y-3">
                {details.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-4 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Subjects & Curriculum Overview
                </h2>
                <Button variant="ghost" size="sm" to="/curriculum">
                  Explore Syllabus
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {band.subjects.map((sub) => (
                  <Badge key={sub} tone="neutral">
                    <BookOpen className="h-3.5 w-3.5" />
                    {sub}
                  </Badge>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Structured around demonstration Tamil Nadu Samacheer Kalvi units. Core concepts are
                taught in Tamil with English academic terminology for seamless exam readiness.
              </p>

              {/* Configurable Academic Streams for Classes 11–12 */}
              {hscStreams && activeStream && (
                <div className="mt-4 space-y-3 border-t border-border pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Configure Higher Secondary Stream ({activeGrade})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hscStreams.map((stream) => (
                      <button
                        key={stream.id}
                        type="button"
                        onClick={() => setSelectedStreamId(stream.id)}
                        className={cn(
                          'rounded-lg border px-3 py-1.5 text-xs font-semibold',
                          selectedStreamId === stream.id
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-border bg-background text-foreground hover:bg-muted'
                        )}
                      >
                        {stream.code}: {stream.name}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-background p-4 space-y-2">
                    <p className="font-display text-sm font-bold text-primary">
                      {activeStream.code} — {activeStream.name}
                    </p>
                    <p className="text-xs text-foreground">
                      <strong>Subjects:</strong> {activeStream.coreSubjects.join(', ')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <strong>Electives:</strong> {activeStream.electiveOptions.join(' • ')}
                    </p>
                    <p className="text-xs text-secondary font-medium">
                      <strong>Pathways:</strong> {activeStream.careerFocus}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </section>

          {/* 6. Weekly Timetable (IST) */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-secondary" />
              <h2 className="font-display text-2xl font-bold text-foreground">
                Weekly Timetable ({activeGrade} • IST)
              </h2>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Day</th>
                    <th className="px-5 py-3.5 font-bold">Morning Block</th>
                    <th className="px-5 py-3.5 font-bold">Midday Block</th>
                    <th className="px-5 py-3.5 font-bold">Afternoon / Clubs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {timetable.map((row) => (
                    <tr key={row.day}>
                      <td className="px-5 py-3.5 font-display font-bold text-primary">{row.day}</td>
                      <td className="px-5 py-3.5 text-foreground">{row.morning}</td>
                      <td className="px-5 py-3.5 text-foreground">{row.midday}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{row.afternoon}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 7. Teaching Methodology & 8. Assessments */}
          <section className="grid gap-6 md:grid-cols-2">
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <Languages className="h-5 w-5 text-secondary" />
                <h2 className="font-display text-xl font-bold">Teaching Methodology</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{details.methodology}</p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <ClipboardCheck className="h-5 w-5 text-accent" />
                <h2 className="font-display text-xl font-bold">Assessments & Feedback</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{details.assessments}</p>
            </Card>
          </section>

          {/* 9. Study Resources & 10. Sample Lesson Preview */}
          <section className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Study Resources & Downloads
              </h2>
              <DownloadableResources resources={details.resources} />
            </div>

            <Card className="space-y-4 border-primary/20 lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Sample Lesson Preview
              </p>
              <h3 className="font-display text-xl font-bold text-foreground">
                {details.sampleLesson.title}
              </h3>
              <div className="rounded-xl bg-background p-4 border border-border">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Tamil Instruction Snippet
                </p>
                <p className="mt-1 text-sm text-foreground">{details.sampleLesson.tamilNote}</p>
              </div>
              <p className="text-xs font-medium text-muted-foreground">
                <strong>English Terminology Bridge:</strong> {details.sampleLesson.englishBridge}
              </p>
            </Card>
          </section>

          {/* 11. Teacher Profiles */}
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-foreground">
              Meet Your Stage Educators
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {teachers.map((t) => (
                <Card key={t.id} className="overflow-hidden p-0">
                  {t.photo && (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                      <PictureImage
                        avifSrc={t.photo.avif}
                        webpSrc={t.photo.webp}
                        fallbackSrc={t.photo.fallback}
                        alt={`${t.name}, ${t.role}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="space-y-2 p-5">
                    <div className="flex items-center gap-2 text-primary">
                      <GraduationCap className="h-4 w-4 text-secondary" />
                      <h3 className="font-display text-base font-bold">{t.name}</h3>
                    </div>
                    <p className="text-xs font-semibold text-secondary">{t.role}</p>
                    <p className="text-xs text-muted-foreground">{t.qualification}</p>
                    <p className="text-sm text-muted-foreground">{t.bio}</p>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* 12. Bottom Admission CTA */}
          <section className="rounded-3xl bg-primary p-8 text-center text-on-primary sm:p-12">
            <div className="mx-auto max-w-2xl space-y-4">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Ready to Enroll in {band.title} ({activeGrade})?
              </h2>
              <p className="text-sm text-slate-200">
                Reserve your seat for 2026–27 or schedule a free Tamil/English live demo with our
                academic team.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button variant="accent" size="lg" to="/admissions/apply">
                  Apply Now
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  to="/curriculum"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Open Curriculum Explorer
                </Button>
              </div>
            </div>
          </section>
        </Container>
      </div>
    </PageTransition>
  );
}

import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { getAllCurricula } from '@/config/curricula.config';
import {
  ACADEMIC_YEARS,
  CURRICULUM_EXPLORER_DATA,
  STAGE_DETAILS,
} from '@/mockData/academicDiscovery';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeroMedia } from '@/components/ui/PageHeroMedia';
import heroCurriculumJpg from '@/assets/images/hero-curriculum-teacher.jpg';
import heroCurriculumWebp from '@/assets/images/hero-curriculum-teacher.webp';
import { Button } from '@/components/ui/Button';
import { DownloadableResources } from '@/components/academics/DownloadableResources';
import { CourseComparison } from '@/components/academics/CourseComparison';
import { cn } from '@/utils/cn';

const ALL_GRADES = ['LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
const ALL_SUBJECTS = ['All', 'Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'];

export function CurriculumPage() {
  const curricula = getAllCurricula();

  // 5 Required Explorer Filters
  const [academicYear, setAcademicYear] = useState(ACADEMIC_YEARS[0]);
  const [boardId, setBoardId] = useState('tn_samacheer');
  const [grade, setGrade] = useState('Class 8');
  const [subject, setSubject] = useState('All');
  const [selectedChapterId, setSelectedChapterId] = useState('tam-1-1');
  const [expandedUnitId, setExpandedUnitId] = useState('tam-1');

  const activeBoard = curricula.find((c) => c.id === boardId) || curricula[0];

  const filteredUnits = useMemo(() => {
    return CURRICULUM_EXPLORER_DATA.chaptersCatalog.filter(
      (u) => subject === 'All' || u.subject === subject
    );
  }, [subject]);

  const flatChapters = useMemo(() => {
    return filteredUnits.flatMap((u) =>
      u.chapters.map((c) => ({ ...c, unitId: u.id, subject: u.subject, unitTitle: u.unitTitle }))
    );
  }, [filteredUnits]);

  const activeChapterIdx = Math.max(
    0,
    flatChapters.findIndex((c) => c.id === selectedChapterId)
  );
  const activeChapter = flatChapters[activeChapterIdx] || flatChapters[0];

  const handleSelectChapter = (chapter) => {
    setSelectedChapterId(chapter.id);
    setExpandedUnitId(chapter.unitId);
  };

  const handleStepChapter = (delta) => {
    if (!flatChapters.length) return;
    const nextIdx = (activeChapterIdx + delta + flatChapters.length) % flatChapters.length;
    handleSelectChapter(flatChapters[nextIdx]);
  };

  return (
    <PageTransition>
      <Breadcrumbs items={[{ label: 'Academics', path: '/programs' }, { label: 'Curriculum Explorer' }]} />

      <div className="py-12 sm:py-16">
        <Container className="space-y-14">
          {/* Header */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Curriculum Explorer
              </p>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl lg:text-5xl">
                Explore Syllabus, Chapters &amp; Sample Lessons
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Filter by academic year, curriculum board, grade, subject, and chapter. Built around{' '}
                <strong className="text-foreground">Tamil Nadu State Board (Samacheer Kalvi)</strong>{' '}
                with an extensible structure for additional Indian curricula.
              </p>
            </div>
            <PageHeroMedia
              webpSrc={heroCurriculumWebp}
              fallbackSrc={heroCurriculumJpg}
              alt="South Indian mathematics teacher presenting geometry concepts on an interactive board"
            />
          </div>

          {/* 5-Filter Curriculum Explorer Bar */}
          <Card className="p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label htmlFor="ce-year" className="mb-1.5 block text-xs font-bold text-foreground">
                  Academic Year
                </label>
                <select
                  id="ce-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ce-board" className="mb-1.5 block text-xs font-bold text-foreground">
                  Curriculum
                </label>
                <select
                  id="ce-board"
                  value={boardId}
                  onChange={(e) => setBoardId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                >
                  {curricula.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ce-grade" className="mb-1.5 block text-xs font-bold text-foreground">
                  Grade
                </label>
                <select
                  id="ce-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                >
                  {ALL_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ce-subject" className="mb-1.5 block text-xs font-bold text-foreground">
                  Subject
                </label>
                <select
                  id="ce-subject"
                  value={subject}
                  onChange={(e) => {
                    const nextSub = e.target.value;
                    setSubject(nextSub);
                    const firstUnit = CURRICULUM_EXPLORER_DATA.chaptersCatalog.find(
                      (u) => nextSub === 'All' || u.subject === nextSub
                    );
                    if (firstUnit?.chapters[0]) {
                      setExpandedUnitId(firstUnit.id);
                      setSelectedChapterId(firstUnit.chapters[0].id);
                    }
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                >
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ce-chapter" className="mb-1.5 block text-xs font-bold text-foreground">
                  Chapter
                </label>
                <select
                  id="ce-chapter"
                  value={activeChapter?.id || ''}
                  onChange={(e) => {
                    const found = flatChapters.find((c) => c.id === e.target.value);
                    if (found) handleSelectChapter(found);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                >
                  {flatChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.subject}: {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span>
                Showing: <strong className="text-foreground">{academicYear}</strong> •{' '}
                <strong className="text-foreground">{activeBoard.name}</strong> •{' '}
                <strong className="text-foreground">{grade}</strong>
              </span>
              <Badge tone={activeBoard.status === 'active' ? 'success' : 'neutral'}>
                {activeBoard.badgeLabel}
              </Badge>
            </div>
          </Card>

          {/* Interactive Syllabus Accordion + Chapter-Level Navigation & Lesson Preview */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left: Syllabus Accordions */}
            <div className="space-y-3 lg:col-span-5">
              <h2 className="font-display text-xl font-bold text-foreground">
                Demonstration Syllabus Units
              </h2>
              {filteredUnits.map((unit) => {
                const isOpen = expandedUnitId === unit.id;
                return (
                  <div
                    key={unit.id}
                    className="overflow-hidden rounded-2xl border border-border bg-surface"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedUnitId(isOpen ? null : unit.id)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-muted/50"
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                          {unit.subject} • {unit.gradeBand}
                        </p>
                        <p className="font-display text-sm font-bold text-foreground">
                          {unit.unitTitle}
                        </p>
                      </div>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                          isOpen && 'rotate-180'
                        )}
                      />
                    </button>

                    {isOpen && (
                      <div className="space-y-1 border-t border-border bg-background p-2">
                        {unit.chapters.map((ch) => {
                          const isSelected = activeChapter?.id === ch.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() =>
                                handleSelectChapter({ ...ch, unitId: unit.id, subject: unit.subject, unitTitle: unit.unitTitle })
                              }
                              className={cn(
                                'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors',
                                isSelected
                                  ? 'bg-primary text-on-primary'
                                  : 'text-foreground hover:bg-muted'
                              )}
                            >
                              <span>{ch.title}</span>
                              <span className={cn('text-[11px]', isSelected ? 'text-slate-200' : 'text-muted-foreground')}>
                                {ch.duration}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Chapter Preview + Next/Prev Navigation */}
            <div className="space-y-6 lg:col-span-7">
              {activeChapter && (
                <Card className="space-y-5 border-primary/20">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                        {activeChapter.subject} • {activeChapter.unitTitle}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
                        {activeChapter.title}
                      </h3>
                    </div>
                    <Badge tone="primary">{activeChapter.duration}</Badge>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-4 space-y-1.5">
                    <p className="text-xs font-bold uppercase text-muted-foreground">
                      Sample Lesson Preview (Tamil Instruction)
                    </p>
                    <p className="text-sm leading-relaxed text-foreground">
                      {activeChapter.tamilConcept}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-muted-foreground">
                      Bilingual Key Terms
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeChapter.englishTerms.map((term) => (
                        <Badge key={term} tone="neutral">
                          <BookOpen className="h-3.5 w-3.5" />
                          {term}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-muted-foreground">
                      Chapter Learning Outcomes
                    </p>
                    <ul className="space-y-2">
                      {activeChapter.outcomes.map((o) => (
                        <li key={o} className="flex items-start gap-2 text-sm text-foreground">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Chapter-Level Navigation */}
                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <Button variant="outline" size="sm" onClick={() => handleStepChapter(-1)}>
                      <ChevronLeft className="h-4 w-4" />
                      Previous Chapter
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleStepChapter(1)}>
                      Next Chapter
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              )}

              {/* Downloadable Resource Interface */}
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-foreground">
                  Downloadable Demonstration Resources
                </h3>
                <DownloadableResources
                  resources={[
                    ...STAGE_DETAILS.middle.resources,
                    ...STAGE_DETAILS.sslc.resources,
                  ].slice(0, 2)}
                />
              </div>
            </div>
          </div>

          {/* Course Comparison Functionality */}
          <section className="border-t border-border pt-12">
            <CourseComparison />
          </section>

          {/* Bottom CTA */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary p-8 text-on-primary sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold">
                Want a Live Walkthrough of This Syllabus?
              </h3>
              <p className="text-sm text-slate-200">
                Book a free 30-minute Tamil or English demo class for {grade}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="accent" to="/admissions/book-demo">
                Book a Free Demo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  );
}

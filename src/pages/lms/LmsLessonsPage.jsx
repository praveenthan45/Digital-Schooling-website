import { useState } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  Clock,
  BookOpen,
  Volume2,
} from 'lucide-react';
import { LMS_RECORDED_LESSONS } from '@/mockData/lmsData';
import { STAGE_DETAILS } from '@/mockData/academicDiscovery';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DownloadableResources } from '@/components/academics/DownloadableResources';
import { cn } from '@/utils/cn';

const SUBJECTS = ['All', 'Tamil', 'English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'];

export function LmsLessonsPage() {
  const [lessons, setLessons] = useState(LMS_RECORDED_LESSONS);
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [activeId, setActiveId] = useState(LMS_RECORDED_LESSONS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState('1.0x');

  const filtered =
    subjectFilter === 'All' ? lessons : lessons.filter((l) => l.subject === subjectFilter);

  const activeLesson = lessons.find((l) => l.id === activeId) || filtered[0] || lessons[0];

  const handleProgressChange = (pct) => {
    setLessons((prev) =>
      prev.map((l) =>
        l.id === activeLesson.id ? { ...l, progressPct: pct, completed: pct === 100 } : l
      )
    );
  };

  const toggleComplete = () => {
    setLessons((prev) =>
      prev.map((l) =>
        l.id === activeLesson.id
          ? { ...l, completed: !l.completed, progressPct: !l.completed ? 100 : 50 }
          : l
      )
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Recorded Lesson Library
          </p>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Subject & Chapter Video Lessons
          </h1>
        </div>
        <p className="text-xs font-medium text-muted-foreground">
          Completed: {lessons.filter((l) => l.completed).length} / {lessons.length} lessons
        </p>
      </div>

      {/* Subject Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {SUBJECTS.map((sub) => (
          <button
            key={sub}
            type="button"
            onClick={() => setSubjectFilter(sub)}
            className={cn(
              'min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
              subjectFilter === sub
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border bg-surface text-foreground hover:bg-muted'
            )}
          >
            {sub}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Interactive Video Lesson Player */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="overflow-hidden p-0">
            <div className="bg-primary p-6 text-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-accent">
                  {activeLesson.subject} • {activeLesson.chapter}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1">
                  <Volume2 className="h-3.5 w-3.5 text-accent" />
                  Instruction: {activeLesson.teachingLanguage}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold">{activeLesson.title}</h2>

              <div className="rounded-xl bg-white/10 p-4 text-sm text-slate-100">
                <p className="text-[11px] font-bold uppercase text-accent">Lesson Summary</p>
                <p className="mt-1">{activeLesson.tamilSummary}</p>
              </div>

              {/* Video Scrubber & Controls */}
              <div className="space-y-3 pt-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  aria-label="Lesson video progress"
                  value={activeLesson.progressPct}
                  onChange={(e) => handleProgressChange(Number(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-bold text-on-accent"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {isPlaying ? 'Pause Preview' : 'Play Preview'}
                    </button>
                    {['1.0x', '1.25x', '1.5x'].map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSpeed(sp)}
                        className={cn(
                          'rounded-lg px-2.5 py-1.5 text-xs font-semibold',
                          speed === sp ? 'bg-white text-primary' : 'bg-white/10 text-slate-200'
                        )}
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-200">
                    {activeLesson.progressPct}% • {activeLesson.durationMins} mins
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex flex-wrap gap-2">
                {activeLesson.englishTerms.map((t) => (
                  <Badge key={t} tone="neutral">
                    <BookOpen className="h-3.5 w-3.5" />
                    {t}
                  </Badge>
                ))}
              </div>
              <Button
                variant={activeLesson.completed ? 'secondary' : 'outline'}
                size="sm"
                onClick={toggleComplete}
              >
                <CheckCircle2 className="h-4 w-4" />
                {activeLesson.completed ? 'Completed' : 'Mark Lesson Complete'}
              </Button>
            </div>
          </Card>

          {/* Downloadable Learning Materials */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-foreground">
              Downloadable Learning Materials
            </h3>
            <DownloadableResources
              resources={[
                ...STAGE_DETAILS.middle.resources,
                ...STAGE_DETAILS.primary.resources.slice(0, 1),
              ]}
            />
          </div>
        </div>

        {/* Right: Chapter & Lesson List */}
        <div className="space-y-3 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-foreground">
            Chapters & Recorded Lessons ({filtered.length})
          </h2>
          <div className="space-y-2.5">
            {filtered.map((lesson) => {
              const isSelected = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    setActiveId(lesson.id);
                    setIsPlaying(false);
                  }}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition-all',
                    isSelected
                      ? 'border-primary bg-primary-soft/50 shadow-xs'
                      : 'border-border bg-surface hover:border-border-strong'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                      {lesson.subject} • {lesson.chapter}
                    </span>
                    {lesson.completed ? (
                      <Badge tone="success">Completed</Badge>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" /> {lesson.durationMins}m
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-foreground">
                    {lesson.title}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Teaching: {lesson.teachingLanguage}</span>
                    <span>{lesson.progressPct}% watched</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

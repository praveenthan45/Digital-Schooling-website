import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  MessageSquare,
  PlayCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const SUBJECT_TILES = [
  {
    id: 'tamil',
    title: 'Tamil (தமிழ்)',
    topic: 'Thirukkural & Ilakkanam',
    progress: 94,
    accent: 'bg-amber-500',
    tint: 'bg-amber-50 border-amber-200/80',
    note: 'Live morning recitation & grammar breakdown in Tamil.',
  },
  {
    id: 'maths',
    title: 'Mathematics',
    topic: 'Geometry & Mensuration',
    progress: 88,
    accent: 'bg-secondary',
    tint: 'bg-sky-50 border-sky-200/80',
    note: 'Step-by-step Samacheer Kalvi whiteboard problem solving.',
  },
  {
    id: 'science',
    title: 'Science',
    topic: 'Optics & Human Physiology',
    progress: 91,
    accent: 'bg-emerald-600',
    tint: 'bg-emerald-50 border-emerald-200/80',
    note: 'Interactive virtual lab simulation with Tamil explanation.',
  },
  {
    id: 'social',
    title: 'Social Science',
    topic: 'South Indian Heritage & Civics',
    progress: 90,
    accent: 'bg-indigo-600',
    tint: 'bg-indigo-50 border-indigo-200/80',
    note: 'Map work and timeline discussions aligned to SCERT.',
  },
];

const SIDE_TABS = [
  { id: 'lessons', icon: BookOpen, label: 'Subjects' },
  { id: 'schedule', icon: Calendar, label: 'IST Schedule' },
  { id: 'doubts', icon: MessageSquare, label: 'Doubt Clinic' },
  { id: 'live', icon: PlayCircle, label: 'Recorded Vault' },
];

export function InteractiveLmsShowcase() {
  const [activeSubjectId, setActiveSubjectId] = useState('tamil');
  const [activeNav, setActiveNav] = useState('lessons');
  const activeSubject =
    SUBJECT_TILES.find((s) => s.id === activeSubjectId) || SUBJECT_TILES[0];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      {/* Left: Editorial Explanation */}
      <div className="space-y-4 lg:col-span-5">
        <p className="text-xs font-bold uppercase tracking-widest text-secondary">
          HOW IT WORKS
        </p>
        <h2 className="font-display text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
          Online Learning That Helps Students Succeed
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground">
          Dedicated Tamil-fluent teachers, structured Samacheer Kalvi curriculum, interactive
          digital materials, and a supportive peer community come together in one calm workspace.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            to="/how-it-works/online-classroom"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary hover:underline"
          >
            Explore Online Classroom <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/lms"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Preview Student LMS <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Right: Interactive Tablet LMS Frame */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-[24px] border-4 border-slate-200 bg-white shadow-[0_20px_50px_-14px_rgba(25,67,145,0.2)]">
          {/* Tablet Top Bar */}
          <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              <span className="font-display text-xs font-extrabold text-primary">
                KalviNet Student Workspace
              </span>
            </div>
            <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
              IST Live • Tamil Medium
            </span>
          </div>

          <div className="grid grid-cols-12">
            {/* Mini Icon Rail */}
            <div className="col-span-2 flex flex-col items-center gap-2 border-r border-border bg-surface/60 py-4 sm:col-span-1">
              {SIDE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeNav === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveNav(tab.id)}
                    title={tab.label}
                    aria-label={tab.label}
                    className={cn(
                      'flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-colors',
                      active
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            {/* Interactive Subject Grid */}
            <div className="col-span-10 space-y-4 bg-[#F4F8FF] p-4 sm:col-span-11 sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {SUBJECT_TILES.map((sub) => {
                  const selected = activeSubjectId === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setActiveSubjectId(sub.id)}
                      className={cn(
                        'cursor-pointer rounded-xl border bg-white p-3.5 text-left transition-all',
                        selected
                          ? 'border-secondary ring-2 ring-secondary/20 shadow-sm'
                          : 'border-border hover:border-border-strong'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-foreground">
                          {sub.title}
                        </span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-foreground">
                          {sub.progress}%
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{sub.topic}</p>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn('h-full rounded-full transition-all', sub.accent)}
                          style={{ width: `${sub.progress}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Subject Live Context Bar */}
              <div
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs',
                  activeSubject.tint
                )}
              >
                <div className="flex items-center gap-2 text-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  <span>
                    <strong>{activeSubject.title}:</strong> {activeSubject.note}
                  </span>
                </div>
                <span className="font-bold text-primary">
                  {activeNav === 'schedule'
                    ? '09:00 AM IST'
                    : activeNav === 'doubts'
                      ? '04:30 PM Doubt Clinic'
                      : activeNav === 'live'
                        ? 'HD Replay Ready'
                        : 'Samacheer Kalvi'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

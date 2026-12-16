import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Video,
  PlaySquare,
  FileCheck2,
  ClipboardList,
  BarChart3,
  ArrowLeft,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PageHead } from '@/components/seo/PageHead';
import { LMS_STUDENT_PROFILE, LMS_INITIAL_NOTIFICATIONS } from '@/mockData/lmsData';
import { cn } from '@/utils/cn';

const LMS_NAV = [
  { label: 'Dashboard', path: '/lms', icon: LayoutDashboard, end: true },
  { label: 'Virtual Classroom', path: '/lms/classroom', icon: Video },
  { label: 'Lessons & Materials', path: '/lms/lessons', icon: PlaySquare },
  { label: 'Homework & Doubts', path: '/lms/assignments', icon: FileCheck2 },
  { label: 'Quizzes & Exams', path: '/lms/assessments', icon: ClipboardList },
  { label: 'Progress & Planner', path: '/lms/progress', icon: BarChart3 },
];

export function LmsLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const unreadCount = LMS_INITIAL_NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <PageHead title="Student LMS Portal | KalviNet Demo" noIndex />
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border bg-surface p-5 lg:flex">
        <div className="space-y-8">
          <Link to="/lms" className="block">
            <BrandLogo compact showSubtext={false} />
            <p className="mt-1 text-[11px] font-semibold text-secondary">
              Student LMS • {LMS_STUDENT_PROFILE.grade}
            </p>
          </Link>

          <nav aria-label="LMS Navigation" className="space-y-1">
            {LMS_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="rounded-xl bg-background p-3 text-xs">
            <p className="font-bold text-foreground">{LMS_STUDENT_PROFILE.name}</p>
            <p className="text-muted-foreground">{LMS_STUDENT_PROFILE.curriculum}</p>
            <p className="mt-1 font-semibold text-secondary">
              Teaching Language: {LMS_STUDENT_PROFILE.teachingLanguage}
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public School Site
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle LMS menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border lg:hidden"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="font-display text-sm font-bold text-foreground sm:text-base">
                Student Learning Portal (IST)
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Primary Teaching Language: Tamil • Interface: English
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/lms/progress"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted"
            >
              <Bell className="h-4 w-4 text-foreground" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
              )}
            </Link>
            <Link
              to="/"
              className="hidden rounded-xl border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted sm:inline-flex"
            >
              Public Site
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="border-b border-border bg-surface p-4 lg:hidden">
            <nav className="space-y-1">
              {LMS_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium',
                        isActive ? 'bg-primary text-on-primary' : 'text-foreground hover:bg-muted'
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

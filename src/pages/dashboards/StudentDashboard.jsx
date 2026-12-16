import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  FileText,
  Award,
  Video,
  PlaySquare,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { DataTable } from '@/components/dashboard/DataTable';
import { SimpleBarChart } from '@/components/dashboard/SimpleBarChart';
import { DownloadableResources } from '@/components/academics/DownloadableResources';
import {
  LMS_LIVE_SCHEDULE,
  LMS_INITIAL_ASSIGNMENTS,
  LMS_EXAM_SCHEDULE,
  LMS_ATTENDANCE_SUMMARY,
  LMS_PERFORMANCE_REPORT,
} from '@/mockData/lmsData';
import { WEEKLY_TIMETABLES, STAGE_DETAILS } from '@/mockData/academicDiscovery';
import { STUDENT_DATA } from '@/mockData/dashboardsData';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const STUDENT_NAV = [
  { label: 'Overview', path: '/student', icon: LayoutDashboard, end: true },
  { label: 'Timetable & Subjects', path: '/student/timetable', icon: Calendar },
  { label: 'Attendance & Exams', path: '/student/attendance', icon: CheckSquare },
  { label: 'Assignments & Resources', path: '/student/assignments', icon: FileText },
  { label: 'Progress & Achievements', path: '/student/progress', icon: Award },
  { label: 'Virtual Classroom', path: '/lms/classroom', icon: Video },
  { label: 'Lesson Videos', path: '/lms/lessons', icon: PlaySquare },
];

export function StudentDashboardLayout() {
  return (
    <DashboardShell roleKey="student" roleLabel="Student Dashboard" navItems={STUDENT_NAV}>
      <Outlet />
    </DashboardShell>
  );
}

export function StudentOverview() {
  const attendanceChart = LMS_ATTENDANCE_SUMMARY.bySubject.map((s) => ({
    label: s.subject.slice(0, 5),
    value: s.pct,
  }));
  const progressChart = LMS_PERFORMANCE_REPORT.map((p) => ({
    label: p.subject.slice(0, 5),
    value: p.term2,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Student Overview (Class 8 • Tamil-First)
          </h1>
          <p className="text-sm text-muted-foreground">
            Today&apos;s IST classes, academic progress, and recent achievements.
          </p>
        </div>
        <Button variant="accent" to="/lms/classroom">
          <Video className="h-4 w-4" />
          Join Classroom Preview
        </Button>
      </div>

      {/* Today's Classes */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {LMS_LIVE_SCHEDULE.map((c) => (
          <Card key={c.id} className="space-y-2 p-5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-secondary">
              <Clock className="h-3.5 w-3.5" /> {c.timeIST}
            </span>
            <h2 className="font-display text-base font-bold text-foreground">
              {c.subject}: {c.topic}
            </h2>
            <p className="text-xs text-muted-foreground">
              {c.teacher} • {c.teachingLanguage}
            </p>
          </Card>
        ))}
      </section>

      {/* Accessible Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SimpleBarChart
            title="Subject-Wise IST Attendance (%)"
            ariaLabel="Bar chart showing student attendance percentage by subject"
            data={attendanceChart}
            unit="%"
            maxVal={100}
            barColor="#142D4E"
          />
        </Card>
        <Card>
          <SimpleBarChart
            title="Term II Academic Performance (%)"
            ariaLabel="Bar chart showing Term II scores by subject"
            data={progressChart}
            unit="%"
            maxVal={100}
            barColor="#2563EB"
          />
        </Card>
      </div>

      {/* Teacher Messages & Achievements */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-foreground">Recent Teacher Messages</h2>
          {STUDENT_DATA.teacherMessages.map((m) => (
            <div key={m.id} className="rounded-xl border border-border bg-background p-4 text-xs space-y-1">
              <div className="flex justify-between font-bold text-foreground">
                <span>{m.teacher} ({m.subject})</span>
                <span className="text-muted-foreground">{m.date}</span>
              </div>
              <p className="text-muted-foreground">{m.message}</p>
            </div>
          ))}
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-foreground">Achievements</h2>
          {STUDENT_DATA.achievements.map((a) => (
            <div key={a.title} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-4">
              <div>
                <p className="font-display text-sm font-bold text-foreground">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.detail}</p>
              </div>
              <Badge tone="accent">{a.date}</Badge>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

export function StudentTimetablePage() {
  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Weekly Timetable (IST) & Enrolled Subjects
      </h1>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-bold">Day</th>
              <th className="px-5 py-3.5 font-bold">Morning</th>
              <th className="px-5 py-3.5 font-bold">Midday</th>
              <th className="px-5 py-3.5 font-bold">Afternoon / Clubs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {WEEKLY_TIMETABLES.middle.map((r) => (
              <tr key={r.day}>
                <td className="px-5 py-3.5 font-bold text-primary">{r.day}</td>
                <td className="px-5 py-3.5">{r.morning}</td>
                <td className="px-5 py-3.5">{r.midday}</td>
                <td className="px-5 py-3.5 text-muted-foreground">{r.afternoon}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LMS_PERFORMANCE_REPORT.map((s) => (
          <Card key={s.subject} className="space-y-2 p-5">
            <Badge tone="secondary">Samacheer Kalvi</Badge>
            <h2 className="font-display text-lg font-bold text-foreground">{s.subject}</h2>
            <p className="text-xs text-muted-foreground">
              Instruction: {s.subject === 'English' ? 'English (Language Learning)' : 'Tamil (Primary)'}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function StudentAttendancePage() {
  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Attendance ({LMS_ATTENDANCE_SUMMARY.overallPct}%) & Examination Schedule
      </h1>
      <Card>
        <SimpleBarChart
          title="Attendance Percentage by Subject"
          data={LMS_ATTENDANCE_SUMMARY.bySubject.map((s) => ({ label: s.subject.slice(0, 6), value: s.pct }))}
          unit="%"
          maxVal={100}
        />
      </Card>
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Half-Yearly Examination Timetable (IST)
        </h2>
        <DataTable
          columns={[
            { key: 'date', label: 'Date' },
            { key: 'timeIST', label: 'IST Window' },
            { key: 'subject', label: 'Subject' },
            { key: 'mode', label: 'Mode' },
          ]}
          rows={LMS_EXAM_SCHEDULE.map((e, i) => ({ id: i, ...e }))}
          searchPlaceholder="Search exam subject..."
        />
      </Card>
    </div>
  );
}

export function StudentAssignmentsSubPage() {
  const [rows] = useState(LMS_INITIAL_ASSIGNMENTS);
  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Assignments & Study Resources
      </h1>
      <DataTable
        columns={[
          { key: 'subject', label: 'Subject' },
          { key: 'title', label: 'Assignment' },
          { key: 'dueIST', label: 'Due (IST)' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => (
              <Badge tone={r.status === 'Graded' ? 'success' : 'accent'}>{r.status}</Badge>
            ),
          },
        ]}
        rows={rows}
        filterKey="status"
        filterLabel="Status"
        searchPlaceholder="Search assignments..."
      />
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground">Study Resources</h2>
        <DownloadableResources resources={STAGE_DETAILS.middle.resources} />
      </div>
    </div>
  );
}

export function StudentProgressSubPage() {
  const { pathname } = useLocation();
  return (
    <div className="space-y-8" data-route={pathname}>
      <h1 className="font-display text-2xl font-bold text-foreground">
        Learning Progress, Teacher Messages & Achievements
      </h1>
      <DataTable
        columns={[
          { key: 'subject', label: 'Subject' },
          { key: 'term1', label: 'Term I (%)' },
          { key: 'term2', label: 'Term II (%)' },
          { key: 'grade', label: 'Grade', render: (r) => <Badge tone="success">{r.grade}</Badge> },
          { key: 'remark', label: 'Teacher Feedback' },
        ]}
        rows={LMS_PERFORMANCE_REPORT.map((p, i) => ({ id: i, ...p }))}
        searchPlaceholder="Search subject..."
        pageSize={6}
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <MessageSquare className="h-4 w-4 text-secondary" /> Teacher Messages
          </h2>
          {STUDENT_DATA.teacherMessages.map((m) => (
            <div key={m.id} className="rounded-xl bg-background p-3.5 text-xs space-y-1">
              <p className="font-bold text-foreground">{m.teacher} ({m.subject})</p>
              <p className="text-muted-foreground">{m.message}</p>
            </div>
          ))}
        </Card>
        <Card className="space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <Award className="h-4 w-4 text-accent" /> Achievements
          </h2>
          {STUDENT_DATA.achievements.map((a) => (
            <div key={a.title} className="rounded-xl bg-background p-3.5 text-xs space-y-1">
              <p className="font-bold text-foreground">{a.title} ({a.date})</p>
              <p className="text-muted-foreground">{a.detail}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import {
  Clock,
  Video,
  PlayCircle,
  FileText,
  ArrowRight,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import {
  LMS_STUDENT_PROFILE,
  LMS_LIVE_SCHEDULE,
  LMS_RECORDED_LESSONS,
  LMS_INITIAL_ASSIGNMENTS,
  LMS_ATTENDANCE_SUMMARY,
  LMS_INITIAL_NOTIFICATIONS,
} from '@/mockData/lmsData';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function LmsOverviewPage() {
  const resumeLesson = LMS_RECORDED_LESSONS.find((l) => !l.completed) || LMS_RECORDED_LESSONS[0];
  const pendingAssignments = LMS_INITIAL_ASSIGNMENTS.filter((a) => a.status === 'Pending');

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            {LMS_STUDENT_PROFILE.grade} • {LMS_STUDENT_PROFILE.curriculum}
          </p>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Welcome back, {LMS_STUDENT_PROFILE.name.split(' (')[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Homeroom Mentor: <strong>{LMS_STUDENT_PROFILE.homeroomMentor}</strong> • Primary Teaching
            Language: <strong>Tamil</strong>
          </p>
        </div>
        <Button variant="accent" to="/lms/classroom">
          <Video className="h-4 w-4" />
          Join Classroom Preview
        </Button>
      </div>

      {/* Live Class Schedule (IST) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-foreground">
            Today&apos;s Live Class Schedule (IST)
          </h2>
          <Link to="/lms/classroom" className="text-xs font-semibold text-secondary hover:underline">
            Open Virtual Classroom →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {LMS_LIVE_SCHEDULE.map((cls) => (
            <Card key={cls.id} className="flex flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary">
                    <Clock className="h-3.5 w-3.5" />
                    {cls.timeIST}
                  </span>
                  <Badge tone={cls.status === 'Live Preview Ready' ? 'success' : 'neutral'}>
                    {cls.status}
                  </Badge>
                </div>
                <h3 className="font-display text-base font-bold text-foreground">
                  {cls.subject}: {cls.topic}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Educator: {cls.teacher} • Instruction: <strong>{cls.teachingLanguage}</strong>
                </p>
              </div>
              <Button
                variant={cls.status === 'Live Preview Ready' ? 'primary' : 'outline'}
                size="sm"
                to="/lms/classroom"
              >
                Enter Classroom Interface
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick Resume + Pending Homework + Attendance & Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">Resume Recorded Lesson</h2>
            <PlayCircle className="h-5 w-5 text-secondary" />
          </div>
          <div className="rounded-xl bg-background p-4 space-y-2">
            <p className="text-xs font-bold text-secondary">
              {resumeLesson.subject} • {resumeLesson.chapter}
            </p>
            <p className="font-display text-sm font-bold text-foreground">{resumeLesson.title}</p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-secondary"
                style={{ width: `${resumeLesson.progressPct}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{resumeLesson.progressPct}% watched</p>
          </div>
          <Button variant="outline" size="sm" to="/lms/lessons" className="w-full">
            Open Lesson Library
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Card>

        <Card className="space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">Pending Homework</h2>
            <FileText className="h-5 w-5 text-accent" />
          </div>
          <div className="space-y-2.5">
            {pendingAssignments.map((asg) => (
              <div key={asg.id} className="rounded-xl border border-border bg-background p-3 text-xs">
                <p className="font-bold text-foreground">{asg.title}</p>
                <p className="mt-0.5 text-muted-foreground">
                  {asg.subject} • Due: {asg.dueIST}
                </p>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" to="/lms/assignments" className="w-full">
            Submit Assignments
          </Button>
        </Card>

        <Card className="space-y-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">Attendance & Alerts</h2>
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div className="rounded-xl bg-success-soft p-3.5 text-success">
            <p className="flex items-center gap-1.5 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4" />
              {LMS_ATTENDANCE_SUMMARY.overallPct}% IST Attendance
            </p>
            <p className="mt-0.5 text-[11px]">
              {LMS_ATTENDANCE_SUMMARY.attendedDays} / {LMS_ATTENDANCE_SUMMARY.totalDays} days
            </p>
          </div>
          <div className="space-y-2">
            {LMS_INITIAL_NOTIFICATIONS.slice(0, 2).map((n) => (
              <p key={n.id} className="text-xs text-muted-foreground">
                • <strong className="text-foreground">{n.title}</strong> ({n.time})
              </p>
            ))}
          </div>
          <Link to="/lms/progress" className="block text-xs font-semibold text-secondary hover:underline">
            View Full Report & Planner →
          </Link>
        </Card>
      </div>
    </div>
  );
}

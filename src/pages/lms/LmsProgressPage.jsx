import { useState } from 'react';
import { BarChart3, Bell, CalendarCheck2, Plus, CheckCircle2 } from 'lucide-react';
import {
  LMS_ATTENDANCE_SUMMARY,
  LMS_PERFORMANCE_REPORT,
  LMS_INITIAL_NOTIFICATIONS,
} from '@/mockData/lmsData';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

const INITIAL_TASKS = [
  { id: 't-1', label: 'Revise Tamil Thirukkural Couplets 1–5 (04:00 PM IST)', done: true },
  { id: 't-2', label: 'Complete Science Force & Pressure Worksheet (05:00 PM IST)', done: false },
  { id: 't-3', label: 'Practice 10 Linear Equation Graph Problems', done: false },
];

export function LmsProgressPage() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTask, setNewTask] = useState('');
  const [notifications, setNotifications] = useState(LMS_INITIAL_NOTIFICATIONS);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks((prev) => [...prev, { id: `t-${Date.now()}`, label: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
          Analytics, Planner & Alerts
        </p>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Attendance, Performance Report, Study Planner & Notifications
        </h1>
      </div>

      {/* Attendance Overview + Performance Report */}
      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">Attendance Overview</h2>
            <Badge tone="success">{LMS_ATTENDANCE_SUMMARY.overallPct}%</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {LMS_ATTENDANCE_SUMMARY.attendedDays} of {LMS_ATTENDANCE_SUMMARY.totalDays} live IST
            school days attended.
          </p>
          <div className="space-y-3 pt-1">
            {LMS_ATTENDANCE_SUMMARY.bySubject.map((item) => (
              <div key={item.subject} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-foreground">{item.subject}</span>
                  <span className="font-bold text-secondary">{item.pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-secondary"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-8">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-secondary" />
            <h2 className="font-display text-lg font-bold text-foreground">
              Academic Performance & Teacher Feedback (Demo Report)
            </h2>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">Subject</th>
                  <th className="px-4 py-3 font-bold">Term I</th>
                  <th className="px-4 py-3 font-bold">Term II</th>
                  <th className="px-4 py-3 font-bold">Grade</th>
                  <th className="px-4 py-3 font-bold">Teacher Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {LMS_PERFORMANCE_REPORT.map((r) => (
                  <tr key={r.subject}>
                    <td className="px-4 py-3 font-bold text-primary">{r.subject}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.term1}%</td>
                    <td className="px-4 py-3 font-semibold text-foreground">{r.term2}%</td>
                    <td className="px-4 py-3">
                      <Badge tone="success">{r.grade}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{r.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Interactive Study Planner + Notifications */}
      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="h-5 w-5 text-secondary" />
            <h2 className="font-display text-lg font-bold text-foreground">
              Personal IST Study Planner
            </h2>
          </div>

          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a study task (e.g., Revise Maths Chapter 2 at 05:30 PM IST)"
              aria-label="New study task"
              className="min-h-[42px] flex-1 rounded-xl border border-border-strong bg-background px-3.5 text-sm"
            />
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>

          <div className="space-y-2">
            {tasks.map((task) => (
              <label
                key={task.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm hover:bg-muted/40"
              >
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                  className="h-4 w-4 accent-primary"
                />
                <span className={cn(task.done && 'line-through text-muted-foreground')}>
                  {task.label}
                </span>
              </label>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-accent" />
              <h2 className="font-display text-lg font-bold text-foreground">Notifications</h2>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-semibold text-secondary hover:underline"
            >
              Mark all read
            </button>
          </div>

          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'rounded-xl border p-3.5 text-xs',
                  n.read ? 'border-border bg-background' : 'border-secondary/30 bg-secondary-soft'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-foreground">{n.title}</span>
                  {n.read && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                </div>
                <p className="mt-1 text-muted-foreground">{n.time}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

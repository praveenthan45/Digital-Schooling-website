import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  UserCheck,
  ClipboardCheck,
  Users,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { DataTable } from '@/components/dashboard/DataTable';
import { SimpleBarChart } from '@/components/dashboard/SimpleBarChart';
import { TEACHER_DATA } from '@/mockData/dashboardsData';
import { STAGE_DETAILS } from '@/mockData/academicDiscovery';
import { DownloadableResources } from '@/components/academics/DownloadableResources';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

const TEACHER_NAV = [
  { label: 'Overview', path: '/teacher', icon: LayoutDashboard, end: true },
  { label: 'Classes & Materials', path: '/teacher/classes', icon: BookOpen },
  { label: 'Attendance', path: '/teacher/attendance', icon: UserCheck },
  { label: 'Assessments & Grading', path: '/teacher/assessments', icon: ClipboardCheck },
  { label: 'Students & Comms', path: '/teacher/students', icon: Users },
];

export function TeacherDashboardLayout() {
  return (
    <DashboardShell roleKey="teacher" roleLabel="Teacher Dashboard" navItems={TEACHER_NAV}>
      <Outlet />
    </DashboardShell>
  );
}

export function TeacherOverview() {
  const chartData = TEACHER_DATA.studentProgress.map((s) => ({
    label: s.name.split(' ')[0],
    value: s.avgScorePct,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Educator Overview — Kavitha Balasubramanian
        </h1>
        <p className="text-sm text-muted-foreground">
          Subject Allocations, IST Lesson Schedule & Student Progress
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {TEACHER_DATA.allocations.map((a) => (
          <Card key={a.id} className="space-y-2 p-5">
            <Badge tone="primary">{a.grade}</Badge>
            <h2 className="font-display text-lg font-bold text-foreground">{a.subject}</h2>
            <p className="text-xs text-muted-foreground">
              {a.students} Students • {a.scheduleIST}
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <SimpleBarChart
          title="Cohort Average Score (%)"
          ariaLabel="Bar chart showing student cohort average scores"
          data={chartData}
          unit="%"
          maxVal={100}
          barColor="#142D4E"
        />
      </Card>
    </div>
  );
}

export function TeacherClassesPage() {
  const [allocations, setAllocations] = useState(TEACHER_DATA.allocations);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [grade, setGrade] = useState('Class 8');
  const [topic, setTopic] = useState('');
  const [slot, setSlot] = useState('Friday, 11:00 AM IST');

  const handleAddLesson = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setAllocations((prev) => [
      ...prev,
      { id: `al-${Date.now()}`, grade, subject: topic.trim(), students: 24, scheduleIST: slot },
    ]);
    setTopic('');
    setScheduleOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Class Management, Lesson Scheduling & Materials
        </h1>
        <Button variant="accent" size="sm" onClick={() => setScheduleOpen(true)}>
          <Plus className="h-4 w-4" />
          Schedule Lesson (IST)
        </Button>
      </div>

      <DataTable
        columns={[
          { key: 'grade', label: 'Grade' },
          { key: 'subject', label: 'Subject / Topic' },
          { key: 'students', label: 'Enrolled' },
          { key: 'scheduleIST', label: 'IST Schedule' },
        ]}
        rows={allocations}
        searchPlaceholder="Search classes..."
      />

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground">Lesson Materials</h2>
        <DownloadableResources resources={STAGE_DETAILS.sslc.resources} />
      </div>

      <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule Live Lesson (IST)">
        <form onSubmit={handleAddLesson} className="space-y-4">
          <div>
            <label htmlFor="tc-grade" className="mb-1 block text-xs font-semibold">Grade</label>
            <select id="tc-grade" value={grade} onChange={(e) => setGrade(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm">
              <option>Class 7</option>
              <option>Class 8</option>
              <option>Class 10 (SSLC)</option>
            </select>
          </div>
          <div>
            <label htmlFor="tc-topic" className="mb-1 block text-xs font-semibold">Lesson Topic</label>
            <input id="tc-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Sangam Poetry Revision" className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" required />
          </div>
          <div>
            <label htmlFor="tc-slot" className="mb-1 block text-xs font-semibold">IST Slot</label>
            <input id="tc-slot" value={slot} onChange={(e) => setSlot(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
          </div>
          <Button type="submit" variant="primary" className="w-full">Save Lesson Schedule</Button>
        </form>
      </Modal>
    </div>
  );
}

export function TeacherAttendancePage() {
  const [roster, setRoster] = useState(TEACHER_DATA.rosterAttendance);
  const [saved, setSaved] = useState(false);

  const cycleStatus = (rollId) => {
    const order = ['Present', 'Absent', 'Late'];
    setRoster((prev) =>
      prev.map((r) => {
        if (r.rollId !== rollId) return r;
        const next = order[(order.indexOf(r.status) + 1) % order.length];
        return { ...r, status: next };
      })
    );
    setSaved(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Attendance Management (Class 8 • 09:00 AM IST)
          </h1>
          <p className="text-xs text-muted-foreground">Click a status pill to cycle Present / Absent / Late.</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setSaved(true)}>
          <CheckCircle2 className="h-4 w-4" />
          Save Session Attendance
        </Button>
      </div>

      {saved && (
        <p className="rounded-xl border border-success/25 bg-success-soft px-4 py-2.5 text-xs font-semibold text-success">
          Attendance recorded in demonstration session.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-bold">Roll ID</th>
              <th className="px-4 py-3 font-bold">Student</th>
              <th className="px-4 py-3 font-bold">District</th>
              <th className="px-4 py-3 font-bold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {roster.map((r) => (
              <tr key={r.rollId}>
                <td className="px-4 py-3 font-mono text-xs">{r.rollId}</td>
                <td className="px-4 py-3 font-semibold">{r.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.district}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => cycleStatus(r.rollId)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-bold',
                      r.status === 'Present' && 'bg-success-soft text-success',
                      r.status === 'Absent' && 'bg-destructive-soft text-destructive',
                      r.status === 'Late' && 'bg-accent-soft text-accent'
                    )}
                  >
                    {r.status}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TeacherAssessmentsPage() {
  const [submissions, setSubmissions] = useState(TEACHER_DATA.submissionsToGrade);
  const [gradingRow, setGradingRow] = useState(null);
  const [scoreInput, setScoreInput] = useState('23/25');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleSaveGrade = (e) => {
    e.preventDefault();
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === gradingRow.id ? { ...s, status: 'Graded', score: scoreInput } : s
      )
    );
    setGradingRow(null);
  };

  const handleCreateAssignment = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSubmissions((prev) => [
      {
        id: `sub-${Date.now()}`,
        student: 'Class 8 Cohort',
        grade: 'Class 8',
        assignment: newTitle.trim(),
        submittedAt: 'Assigned Today',
        status: 'Pending Review',
        score: '',
      },
      ...prev,
    ]);
    setNewTitle('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Assignments, Assessments & Grading
        </h1>
        <Button variant="accent" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Assignment
        </Button>
      </div>

      <DataTable
        columns={[
          { key: 'student', label: 'Student' },
          { key: 'grade', label: 'Grade' },
          { key: 'assignment', label: 'Assignment' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => (
              <Badge tone={r.status === 'Graded' ? 'success' : 'accent'}>{r.status}</Badge>
            ),
          },
          { key: 'score', label: 'Score', render: (r) => r.score || '—' },
          {
            key: 'action',
            label: 'Action',
            render: (r) => (
              <Button variant="outline" size="sm" onClick={() => setGradingRow(r)}>
                {r.status === 'Graded' ? 'Edit Grade' : 'Grade'}
              </Button>
            ),
          },
        ]}
        rows={submissions}
        filterKey="status"
        filterLabel="Status"
        searchPlaceholder="Search student or assignment..."
      />

      <Modal open={Boolean(gradingRow)} onClose={() => setGradingRow(null)} title={`Grade: ${gradingRow?.student || ''}`}>
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <p className="text-xs text-muted-foreground">{gradingRow?.assignment}</p>
          <div>
            <label htmlFor="gr-score" className="mb-1 block text-xs font-semibold">Marks / Grade</label>
            <input id="gr-score" value={scoreInput} onChange={(e) => setScoreInput(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" required />
          </div>
          <Button type="submit" variant="primary" className="w-full">Save Grade</Button>
        </form>
      </Modal>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Assignment">
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div>
            <label htmlFor="ca-title" className="mb-1 block text-xs font-semibold">Assignment Title</label>
            <input id="ca-title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g., Unit 3 Tamil Grammar Practice" className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" required />
          </div>
          <Button type="submit" variant="accent" className="w-full">Publish Assignment (Demo)</Button>
        </form>
      </Modal>
    </div>
  );
}

export function TeacherStudentsPage() {
  const [commsStudent, setCommsStudent] = useState(null);
  const [msgText, setMsgText] = useState('');
  const [sentInfo, setSentInfo] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    setSentInfo(`Simulated message logged for ${commsStudent?.name}'s parent.`);
    setMsgText('');
    setCommsStudent(null);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Student Progress & Parent Communication
      </h1>
      {sentInfo && (
        <p className="rounded-xl border border-success/25 bg-success-soft px-4 py-2.5 text-xs font-semibold text-success">
          {sentInfo}
        </p>
      )}
      <DataTable
        columns={[
          { key: 'rollId', label: 'Roll ID' },
          { key: 'name', label: 'Student' },
          { key: 'grade', label: 'Grade' },
          { key: 'attendancePct', label: 'Attendance', render: (r) => `${r.attendancePct}%` },
          { key: 'avgScorePct', label: 'Avg Score', render: (r) => `${r.avgScorePct}%` },
          { key: 'status', label: 'Standing', render: (r) => <Badge tone={r.status === 'Excelling' || r.status === 'On Track' ? 'success' : 'accent'}>{r.status}</Badge> },
          {
            key: 'comms',
            label: 'Connect',
            render: (r) => (
              <Button variant="outline" size="sm" onClick={() => setCommsStudent(r)}>
                Message Parent
              </Button>
            ),
          },
        ]}
        rows={TEACHER_DATA.studentProgress}
        filterKey="grade"
        filterLabel="Grade"
        searchPlaceholder="Search students..."
      />

      <Modal open={Boolean(commsStudent)} onClose={() => setCommsStudent(null)} title={`Message Parent of ${commsStudent?.name || ''}`}>
        <form onSubmit={handleSend} className="space-y-4">
          <textarea rows={3} value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Write feedback in Tamil or English..." className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm" required />
          <Button type="submit" variant="primary" className="w-full">Send Message (Demo)</Button>
        </form>
      </Modal>
    </div>
  );
}

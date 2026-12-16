import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  MessageSquare,
  IndianRupee,
  CalendarClock,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { DataTable } from '@/components/dashboard/DataTable';
import { SimpleBarChart } from '@/components/dashboard/SimpleBarChart';
import { PARENT_DATA } from '@/mockData/dashboardsData';
import { LMS_ATTENDANCE_SUMMARY, LMS_PERFORMANCE_REPORT } from '@/mockData/lmsData';
import { formatINR } from '@/utils/formatters';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

const PARENT_NAV = [
  { label: 'Child Overview', path: '/parent', icon: LayoutDashboard, end: true },
  { label: 'Attendance & Performance', path: '/parent/performance', icon: TrendingUp },
  { label: 'Assignments & Teachers', path: '/parent/communication', icon: MessageSquare },
  { label: 'Fees & Admission Status', path: '/parent/fees', icon: IndianRupee },
  { label: 'Parent-Teacher Meetings', path: '/parent/meetings', icon: CalendarClock },
];

export function ParentDashboardLayout() {
  return (
    <DashboardShell roleKey="parent" roleLabel="Parent Dashboard" navItems={PARENT_NAV}>
      <Outlet />
    </DashboardShell>
  );
}

export function ParentOverview() {
  const { child } = PARENT_DATA;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Parent Learning Partner Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitoring <strong>{child.name}</strong> • {child.grade} • {child.curriculum}
          </p>
        </div>
        <Badge tone="success">{child.admissionStatus}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">IST Attendance</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-primary">
            {child.attendancePct}%
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Overall Performance</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-secondary">
            {child.overallGrade}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Teaching Language</p>
          <p className="mt-1 font-display text-xl font-bold text-foreground">
            {child.teachingLanguage}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Next PTM (IST)</p>
          <p className="mt-1 font-display text-sm font-bold text-foreground">
            20 Dec, 06:30 PM IST
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SimpleBarChart
            title="Child's Attendance by Subject (%)"
            data={LMS_ATTENDANCE_SUMMARY.bySubject.map((s) => ({
              label: s.subject.slice(0, 5),
              value: s.pct,
            }))}
            unit="%"
            maxVal={100}
            barColor="#142D4E"
          />
        </Card>
        <Card>
          <SimpleBarChart
            title="Term II Progress Report (%)"
            data={LMS_PERFORMANCE_REPORT.map((p) => ({
              label: p.subject.slice(0, 5),
              value: p.term2,
            }))}
            unit="%"
            maxVal={100}
            barColor="#2563EB"
          />
        </Card>
      </div>
    </div>
  );
}

export function ParentPerformancePage() {
  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Attendance Tracking & Progress Reports
      </h1>
      <DataTable
        columns={[
          { key: 'subject', label: 'Subject' },
          { key: 'term1', label: 'Term I (%)' },
          { key: 'term2', label: 'Term II (%)' },
          { key: 'grade', label: 'Grade', render: (r) => <Badge tone="success">{r.grade}</Badge> },
          { key: 'remark', label: 'Educator Remark' },
        ]}
        rows={LMS_PERFORMANCE_REPORT.map((r, i) => ({ id: i, ...r }))}
        searchPlaceholder="Filter by subject..."
        pageSize={6}
      />
    </div>
  );
}

export function ParentCommunicationPage() {
  const [messages, setMessages] = useState([
    { id: 'm1', from: 'Karthik Veerappan (Homeroom)', text: 'Kavin is doing very well in Tamil and Science discussions.' },
  ]);
  const [draft, setDraft] = useState('');

  const sendMsg = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, from: 'Meenakshi A. (Parent - Demo)', text: draft.trim() },
    ]);
    setDraft('');
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Assignment Completion & Teacher Communication
      </h1>
      <DataTable
        columns={[
          { key: 'subject', label: 'Subject' },
          { key: 'title', label: 'Assignment' },
          { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Graded' ? 'success' : 'accent'}>{r.status}</Badge> },
          { key: 'score', label: 'Score / Due' },
        ]}
        rows={PARENT_DATA.assignmentCompletion}
        filterKey="status"
        filterLabel="Status"
      />

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Teacher Communication (Demo Preview)
        </h2>
        <div className="space-y-2.5">
          {messages.map((m) => (
            <div key={m.id} className="rounded-xl border border-border bg-background p-3.5 text-xs">
              <p className="font-bold text-foreground">{m.from}</p>
              <p className="mt-1 text-muted-foreground">{m.text}</p>
            </div>
          ))}
        </div>
        <form onSubmit={sendMsg} className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a note to the homeroom mentor..."
            className="min-h-[42px] flex-1 rounded-xl border border-border-strong bg-background px-3.5 text-sm"
          />
          <Button type="submit" variant="primary" size="sm">
            Send (Demo)
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function ParentFeesPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">
          INR Fee Information & Admission Status
        </h1>
        <Badge tone="success">{PARENT_DATA.child.admissionStatus}</Badge>
      </div>
      <DataTable
        columns={[
          { key: 'id', label: 'Receipt ID' },
          { key: 'term', label: 'Fee Term' },
          { key: 'amountINR', label: 'Amount (INR)', render: (r) => <span className="font-bold">{formatINR(r.amountINR)}</span> },
          { key: 'date', label: 'Date / Due' },
          { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'success' : 'neutral'}>{r.status}</Badge> },
        ]}
        rows={PARENT_DATA.feeLedger}
        searchPlaceholder="Search fee ledger..."
      />
    </div>
  );
}

export function ParentMeetingsPage() {
  const [meetings, setMeetings] = useState(PARENT_DATA.ptmMeetings);
  const [modalOpen, setModalOpen] = useState(false);
  const [teacher, setTeacher] = useState('Kavitha Balasubramanian (Tamil)');
  const [slot, setSlot] = useState('22 Dec 2026, 06:30 PM IST');

  const handleBookPtm = (e) => {
    e.preventDefault();
    setMeetings((prev) => [
      { id: `PTM-${Date.now()}`, teacher, dateIST: slot, language: 'Tamil', status: 'Confirmed (Demo)' },
      ...prev,
    ]);
    setModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Parent-Teacher Meetings (IST)
        </h1>
        <Button variant="accent" size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Schedule PTM
        </Button>
      </div>

      <DataTable
        columns={[
          { key: 'teacher', label: 'Educator' },
          { key: 'dateIST', label: 'Scheduled IST Slot' },
          { key: 'language', label: 'Language' },
          { key: 'status', label: 'Status', render: (r) => <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> {r.status}</Badge> },
        ]}
        rows={meetings}
        searchPlaceholder="Search meetings..."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Parent-Teacher Meeting">
        <form onSubmit={handleBookPtm} className="space-y-4">
          <div>
            <label htmlFor="ptm-t" className="mb-1 block text-xs font-semibold">Select Educator</label>
            <select id="ptm-t" value={teacher} onChange={(e) => setTeacher(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm">
              <option>Kavitha Balasubramanian (Tamil)</option>
              <option>Aravindhan Sundaram (Mathematics)</option>
              <option>Karthik Veerappan (Homeroom & Science)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ptm-s" className="mb-1 block text-xs font-semibold">IST Evening Slot</label>
            <select id="ptm-s" value={slot} onChange={(e) => setSlot(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm">
              <option>22 Dec 2026, 06:30 PM IST</option>
              <option>23 Dec 2026, 07:00 PM IST</option>
              <option>26 Dec 2026, 11:00 AM IST</option>
            </select>
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Confirm PTM Slot
          </Button>
        </form>
      </Modal>
    </div>
  );
}

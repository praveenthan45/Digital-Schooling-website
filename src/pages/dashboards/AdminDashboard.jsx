import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  IndianRupee,
  Settings,
  Plus,
  Sparkles,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { DataTable } from '@/components/dashboard/DataTable';
import { SimpleBarChart } from '@/components/dashboard/SimpleBarChart';
import { KalviAiKnowledgeManager } from '@/components/dashboard/KalviAiKnowledgeManager';
import { ADMIN_DATA, TEACHER_DATA } from '@/mockData/dashboardsData';
import { GRADE_BANDS } from '@/mockData/programs';
import { getAllCurricula } from '@/config/curricula.config';
import { formatINR } from '@/utils/formatters';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

const ADMIN_NAV = [
  { label: 'Executive Overview', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Admissions & Records', path: '/admin/records', icon: Users },
  { label: 'Academics & Timetables', path: '/admin/academics', icon: BookOpen },
  { label: 'INR Fees & Reports', path: '/admin/finance', icon: IndianRupee },
  { label: 'Content, Events & Support', path: '/admin/operations', icon: Settings },
  { label: 'Kalvi AI Knowledge', path: '/admin/kalvi-ai', icon: Sparkles },
];

export function AdminDashboardLayout() {
  return (
    <DashboardShell roleKey="admin" roleLabel="Admin Operations" navItems={ADMIN_NAV}>
      <Outlet />
    </DashboardShell>
  );
}

export function AdminOverview() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          School Administration Overview (Demo Dataset)
        </h1>
        <p className="text-sm text-muted-foreground">
          Admissions pipeline, student & faculty records, INR fee ledger, and operations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Demo Student Records</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-primary">1,080</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Admissions Queue</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-secondary">
            {ADMIN_DATA.admissionsQueue.length} Active
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Faculty Members</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
            {ADMIN_DATA.teachers.length} Sample
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase text-muted-foreground">Open Support Tickets</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-accent">
            {ADMIN_DATA.supportRequests.filter((s) => s.status === 'Open').length} Open
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SimpleBarChart
            title="Synthetic Enrollment by Stage"
            data={ADMIN_DATA.metricsChart}
            barColor="#142D4E"
          />
        </Card>
        <Card>
          <SimpleBarChart
            title="Demo INR Fee Collection (Lakhs)"
            data={ADMIN_DATA.feeCollectionChart}
            unit="L"
            barColor="#2563EB"
          />
        </Card>
      </div>
    </div>
  );
}

export function AdminRecordsPage() {
  const [tab, setTab] = useState('admissions');
  const [admissions, setAdmissions] = useState(ADMIN_DATA.admissionsQueue);
  const [teachers, setTeachers] = useState(ADMIN_DATA.teachers);
  const [addTeacherOpen, setAddTeacherOpen] = useState(false);
  const [tName, setTName] = useState('');
  const [tSub, setTSub] = useState('Tamil');

  const approveAdmission = (id) => {
    setAdmissions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Approved (Demo)' } : a))
    );
  };

  const handleAddTeacher = (e) => {
    e.preventDefault();
    if (!tName.trim()) return;
    setTeachers((prev) => [
      {
        id: `KN-FAC-${Math.floor(120 + Math.random() * 800)}`,
        name: tName.trim(),
        subject: tSub,
        qualification: 'M.Sc., B.Ed.',
        district: 'Chennai',
        status: 'Active',
      },
      ...prev,
    ]);
    setTName('');
    setAddTeacherOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Admissions, Students, Parents & Teacher Management
        </h1>
        {tab === 'teachers' && (
          <Button variant="accent" size="sm" onClick={() => setAddTeacherOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Educator
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'admissions', label: 'Admission Management' },
          { id: 'students', label: 'Student Records' },
          { id: 'parents', label: 'Parent Records' },
          { id: 'teachers', label: 'Teacher Management' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-xl border px-4 py-2 text-xs font-semibold',
              tab === t.id
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border bg-surface text-foreground hover:bg-muted'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'admissions' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Ref ID' },
            { key: 'student', label: 'Applicant' },
            { key: 'grade', label: 'Grade' },
            { key: 'district', label: 'District' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status.includes('Approved') ? 'success' : 'accent'}>{r.status}</Badge> },
            {
              key: 'action',
              label: 'Action',
              render: (r) => (
                <Button variant="outline" size="sm" onClick={() => approveAdmission(r.id)}>
                  Approve
                </Button>
              ),
            },
          ]}
          rows={admissions}
          filterKey="status"
          filterLabel="Status"
          searchPlaceholder="Search applications..."
        />
      )}

      {tab === 'students' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Student ID' },
            { key: 'name', label: 'Name' },
            { key: 'grade', label: 'Grade' },
            { key: 'district', label: 'District' },
            { key: 'language', label: 'Instruction' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone="success">{r.status}</Badge> },
          ]}
          rows={ADMIN_DATA.students}
          filterKey="grade"
          filterLabel="Grade"
          searchPlaceholder="Search students..."
        />
      )}

      {tab === 'parents' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Parent ID' },
            { key: 'name', label: 'Parent Name' },
            { key: 'student', label: 'Student' },
            { key: 'district', label: 'District' },
            { key: 'phone', label: 'Phone' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone="success">{r.status}</Badge> },
          ]}
          rows={ADMIN_DATA.parents}
          searchPlaceholder="Search parent records..."
        />
      )}

      {tab === 'teachers' && (
        <DataTable
          columns={[
            { key: 'id', label: 'Faculty ID' },
            { key: 'name', label: 'Educator' },
            { key: 'subject', label: 'Subject' },
            { key: 'qualification', label: 'Credentials' },
            { key: 'district', label: 'Hub' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone="success">{r.status}</Badge> },
          ]}
          rows={teachers}
          searchPlaceholder="Search faculty..."
        />
      )}

      <Modal open={addTeacherOpen} onClose={() => setAddTeacherOpen(false)} title="Add Educator (Demo)">
        <form onSubmit={handleAddTeacher} className="space-y-4">
          <div>
            <label htmlFor="adm-tn" className="mb-1 block text-xs font-semibold">Educator Name</label>
            <input id="adm-tn" value={tName} onChange={(e) => setTName(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" required />
          </div>
          <div>
            <label htmlFor="adm-ts" className="mb-1 block text-xs font-semibold">Primary Subject</label>
            <input id="adm-ts" value={tSub} onChange={(e) => setTSub(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" required />
          </div>
          <Button type="submit" variant="primary" className="w-full">Add to Faculty Table</Button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminAcademicsPage() {
  const curricula = getAllCurricula();
  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        Academic Programs, Curriculum, Class Allocation & Timetables
      </h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {curricula.map((c) => (
          <Card key={c.id} className="space-y-2 p-5">
            <Badge tone={c.status === 'active' ? 'success' : 'neutral'}>{c.badgeLabel}</Badge>
            <h2 className="font-display text-base font-bold">{c.shortName}</h2>
            <p className="text-xs text-muted-foreground">{c.gradesSupported}</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">Academic Programs & Tuition</h2>
        <DataTable
          columns={[
            { key: 'title', label: 'Stage' },
            { key: 'grades', label: 'Grades' },
            { key: 'istHours', label: 'IST Window' },
            { key: 'annualFeeINR', label: 'Annual Fee', render: (r) => formatINR(r.annualFeeINR) },
          ]}
          rows={GRADE_BANDS}
          searchPlaceholder="Search programs..."
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">Class Allocation & Timetable Summary</h2>
        <DataTable
          columns={[
            { key: 'grade', label: 'Class' },
            { key: 'subject', label: 'Subject' },
            { key: 'students', label: 'Allocated' },
            { key: 'scheduleIST', label: 'IST Timetable' },
          ]}
          rows={TEACHER_DATA.allocations}
          searchPlaceholder="Search class allocations..."
        />
      </Card>
    </div>
  );
}

export function AdminFinancePage() {
  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-foreground">
        INR Fee Management & Financial Reports
      </h1>
      <DataTable
        columns={[
          { key: 'id', label: 'Invoice' },
          { key: 'family', label: 'Parent / Family' },
          { key: 'grade', label: 'Grade' },
          { key: 'amountINR', label: 'Annual INR', render: (r) => <span className="font-bold">{formatINR(r.amountINR)}</span> },
          { key: 'plan', label: 'Plan' },
          { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'success' : 'accent'}>{r.status}</Badge> },
        ]}
        rows={ADMIN_DATA.fees}
        filterKey="status"
        filterLabel="Status"
        searchPlaceholder="Search invoices..."
      />
      <Card>
        <SimpleBarChart
          title="Demo Fee Collection Trend (INR Lakhs)"
          data={ADMIN_DATA.feeCollectionChart}
          unit="L"
        />
      </Card>
    </div>
  );
}

export function AdminOperationsPage() {
  const [events, setEvents] = useState(ADMIN_DATA.events);
  const [tickets, setTickets] = useState(ADMIN_DATA.supportRequests);
  const [eventOpen, setEventOpen] = useState(false);
  const [evTitle, setEvTitle] = useState('');

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    setEvents((prev) => [
      { id: `EV-${Date.now()}`, title: evTitle.trim(), dateIST: '20 Jan 2027, 10:00 AM IST', audience: 'All Grades', status: 'Scheduled' },
      ...prev,
    ]);
    setEvTitle('');
    setEventOpen(false);
  };

  const resolveTicket = (id) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'Resolved' } : t)));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Content Management, Events & Support Requests
        </h1>
        <Button variant="accent" size="sm" onClick={() => setEventOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      </div>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">School Events & Content</h2>
        <DataTable
          columns={[
            { key: 'title', label: 'Event / Notice' },
            { key: 'dateIST', label: 'IST Date' },
            { key: 'audience', label: 'Audience' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone="secondary">{r.status}</Badge> },
          ]}
          rows={events}
          searchPlaceholder="Search events..."
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">Support Requests</h2>
        <DataTable
          columns={[
            { key: 'id', label: 'Ticket' },
            { key: 'requester', label: 'Requester' },
            { key: 'topic', label: 'Topic' },
            { key: 'priority', label: 'Priority' },
            { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Resolved' ? 'success' : 'accent'}>{r.status}</Badge> },
            {
              key: 'act',
              label: 'Action',
              render: (r) =>
                r.status !== 'Resolved' ? (
                  <Button variant="outline" size="sm" onClick={() => resolveTicket(r.id)}>
                    Mark Resolved
                  </Button>
                ) : (
                  '—'
                ),
            },
          ]}
          rows={tickets}
          searchPlaceholder="Search support tickets..."
        />
      </Card>

      <Modal open={eventOpen} onClose={() => setEventOpen(false)} title="Create School Event">
        <form onSubmit={handleAddEvent} className="space-y-4">
          <input value={evTitle} onChange={(e) => setEvTitle(e.target.value)} placeholder="Event title (e.g., Tamil Debate Finals)" className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" required />
          <Button type="submit" variant="primary" className="w-full">Publish Event (Demo)</Button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminKalviAiKnowledgePage() {
  return <KalviAiKnowledgeManager />;
}

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Eye,
  FileText,
  HelpCircle,
  History,
  IndianRupee,
  Lock,
  MessageSquareWarning,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { API_CONFIG } from '@/services/apiClient';
import {
  getLiveFeeSchedule,
  resetLiveFeeSchedule,
  saveLiveFeeSchedule,
  syncPublishedAdminRagDocs,
} from '@/services/feeScheduleStore';
import { cn } from '@/utils/cn';

const TABS = [
  { id: 'fees', label: 'Live Fees', icon: IndianRupee },
  { id: 'documents', label: 'Documents & Uploads', icon: FileText },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'sync', label: 'Sync & Test', icon: RefreshCw },
  { id: 'review', label: 'Unanswered & Feedback', icon: MessageSquareWarning },
  { id: 'audit', label: 'Audit Log', icon: History },
];

const DEMO_OVERVIEW = {
  indexed_documents_count: 18,
  managed_documents_count: 3,
  published_managed_count: 1,
  pending_approval_count: 2,
  total_chunks: 66,
  open_unanswered_count: 2,
  feedback_summary: { up: 18, down: 3, total: 21 },
  last_sync: {
    job_id: 'sync-demo-01',
    status: 'completed',
    started_by: 'admin-demo',
    documents_processed: 18,
    chunks_added: 0,
    chunks_updated: 0,
    chunks_skipped: 66,
    chunks_removed: 0,
    errors: [],
    started_at: '2026-12-19T04:43:00Z',
  },
};

const DEMO_MANAGED_DOCS = [
  {
    document_id: 'mgr-school-policies-demo',
    title: 'Child Safety & Digital Etiquette Circular',
    url: '/documents/school-policies.txt',
    category: 'approved_documents',
    section: 'Policies',
    source_type: 'text',
    status: 'published',
    chunk_count: 3,
    updated_date: '2026-12-19',
    content_text:
      'KalviNet Academy prioritizes student digital safety and data minimization. Public chats never request Aadhaar, OTPs, or home addresses.',
  },
  {
    document_id: 'mgr-holiday-calendar-demo',
    title: 'Term III Revision & Pongal Schedule (Draft)',
    url: '/admissions',
    category: 'admissions_fees',
    section: 'Academic Calendar',
    source_type: 'pdf',
    status: 'draft',
    chunk_count: 0,
    updated_date: '2026-12-19',
    content_text:
      'Draft circular awaiting principal review before publishing to the public Kalvi AI chatbot.',
  },
  {
    document_id: 'faq-emi-demo',
    title: 'Are monthly INR fee installment plans available?',
    url: '/faq',
    category: 'faq',
    section: 'FAQ',
    source_type: 'faq',
    status: 'approved',
    chunk_count: 0,
    updated_date: '2026-12-19',
    content_text:
      '## Are monthly INR fee installment plans available?\n\nYes. Term-wise and monthly UPI/EMI installment options are available as noted on /faq.',
  },
];

const DEMO_INDEXED_PAGES = [
  { document_id: 'school-admissions-fees', page_title: 'Admissions Procedure, Eligibility & INR Fees', url: '/admissions', category: 'admissions_fees', chunks: 6, updated_date: '2026-12-19' },
  { document_id: 'school-academic-programs', page_title: 'Academic Programs (LKG to Class 12)', url: '/academics/programs', category: 'programs', chunks: 5, updated_date: '2026-12-19' },
  { document_id: 'school-faqs', page_title: 'Frequently Asked Questions (FAQs)', url: '/faq', category: 'faq', chunks: 4, updated_date: '2026-12-19' },
  { document_id: 'school-partner-directory', page_title: 'South India Partner Schools Directory', url: '/find-school', category: 'schools_directory', chunks: 7, updated_date: '2026-12-19' },
];

const STATUS_TONE = {
  draft: 'muted',
  approved: 'accent',
  published: 'success',
  completed: 'success',
  failed: 'destructive',
};

export function KalviAiKnowledgeManager() {
  const [activeTab, setActiveTab] = useState('fees');
  const [adminToken, setAdminToken] = useState('');
  const [liveConnected, setLiveConnected] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feeDraft, setFeeDraft] = useState(() => getLiveFeeSchedule().fees);
  const [feeUpdatedAt, setFeeUpdatedAt] = useState(() => getLiveFeeSchedule().updatedAt);

  const [overview, setOverview] = useState(DEMO_OVERVIEW);
  const [managedDocs, setManagedDocs] = useState(DEMO_MANAGED_DOCS);
  const [indexedDocs, setIndexedDocs] = useState(DEMO_INDEXED_PAGES);
  const [unanswered, setUnanswered] = useState([
    { id: 'uq-1', question: 'Does KalviNet provide weekend robotics lab sessions in Tirunelveli?', intent: 'SCHOOL_INFORMATION', language: 'english', resolved: false, created_at: '2026-12-19T04:50:00Z' },
    { id: 'uq-2', question: '2027-28 hostel transport route irukka?', intent: 'SCHOOL_INFORMATION', language: 'tanglish', resolved: false, created_at: '2026-12-19T04:55:00Z' },
  ]);
  const [feedback, setFeedback] = useState([
    { feedback_id: 'fb-1', rating: 'up', comment_redacted: 'Clear Tamil explanation for quadratic formula.', message_id: 'msg-101', created_at: '2026-12-19T04:20:00Z' },
    { feedback_id: 'fb-2', rating: 'down', comment_redacted: 'Need exact Class 6 kit fee breakdown [REDACTED_ID]', message_id: 'msg-204', created_at: '2026-12-19T04:40:00Z' },
  ]);
  const [auditLogs, setAuditLogs] = useState([
    { id: 'aud-1', actor_user_id: 'admin-demo', action: 'sync', target_type: 'collection', target_id: 'kalvinet_knowledge', details: { skipped: 66, added: 0 }, created_at: '2026-12-19T04:43:00Z' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [syncResult, setSyncResult] = useState(null);
  const [testQueryText, setTestQueryText] = useState('What is the LKG annual fee structure?');
  const [testResult, setTestResult] = useState(null);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [editDoc, setEditDoc] = useState(null);
  const [faqModalOpen, setFaqModalOpen] = useState(false);

  // Form states
  const [docForm, setDocForm] = useState({ title: '', url: '/documents', category: 'approved_documents', section: 'Approved Knowledge', content: '' });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadMeta, setUploadMeta] = useState({ title: '', url: '/documents', category: 'approved_documents', section: 'Uploaded Document' });
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: 'faq', url: '/faq' });

  const adminFetch = useCallback(
    async (path, options = {}) => {
      const base = (API_CONFIG.baseUrl || '').replace(/\/$/, '');
      const headers = { ...(options.headers || {}) };
      if (adminToken.trim()) {
        headers.Authorization = `Bearer ${adminToken.trim()}`;
      }
      if (!(options.body instanceof FormData) && options.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }
      const res = await fetch(`${base}${path}`, { ...options, headers });
      if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try {
          const err = await res.json();
          msg = err.message || msg;
        } catch {
          // ignore
        }
        throw new Error(msg);
      }
      return res.json();
    },
    [adminToken]
  );

  const loadLiveData = useCallback(async () => {
    if (!adminToken.trim()) return;
    setLoading(true);
    setStatusBanner(null);
    try {
      const [ov, docs, uq, fb, aud] = await Promise.all([
        adminFetch('/api/admin/rag/overview'),
        adminFetch('/api/admin/rag/documents'),
        adminFetch('/api/admin/rag/unanswered'),
        adminFetch('/api/admin/rag/feedback'),
        adminFetch('/api/admin/rag/audit-logs'),
      ]);
      setOverview(ov);
      setManagedDocs(docs.managed_documents || []);
      setIndexedDocs(docs.indexed_documents || []);
      setUnanswered(uq || []);
      setFeedback(fb || []);
      setAuditLogs(aud || []);
      setLiveConnected(true);
      setStatusBanner({ tone: 'success', text: 'Connected to live RBAC-protected /api/admin/rag backend.' });
    } catch (err) {
      setLiveConnected(false);
      setStatusBanner({ tone: 'error', text: `Live admin connection failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  }, [adminFetch, adminToken]);

  useEffect(() => {
    if (!adminToken.trim()) setLiveConnected(false);
  }, [adminToken]);

  useEffect(() => {
    if (!liveConnected) {
      syncPublishedAdminRagDocs(managedDocs);
    }
  }, [managedDocs, liveConnected]);

  const handleSaveLiveFees = async (e) => {
    e.preventDefault();
    const saved = saveLiveFeeSchedule(feeDraft, liveConnected ? 'admin-live' : 'admin-demo');
    setFeeDraft(saved.fees);
    setFeeUpdatedAt(saved.updatedAt);

    if (liveConnected) {
      try {
        await adminFetch('/api/admin/rag/fees', {
          method: 'PUT',
          body: JSON.stringify({ fees: saved.fees }),
        });
        await loadLiveData();
        setStatusBanner({
          tone: 'success',
          text: 'Live fee structure saved and immediately re-indexed in ChromaDB + website!',
        });
      } catch (err) {
        setStatusBanner({ tone: 'error', text: `Fee sync to backend failed: ${err.message}` });
      }
      return;
    }

    recordDemoAudit('update_fees', 'school-live-fee-schedule', {
      bands: saved.fees.length,
      updatedAt: saved.updatedAt,
    });
    setStatusBanner({
      tone: 'success',
      text: 'Live fees updated! Both the website tables (/admissions, Course Comparison) and Kalvi AI now answer with the new fee figures immediately.',
    });
  };

  const handleResetFees = () => {
    const reset = resetLiveFeeSchedule();
    setFeeDraft(reset.fees);
    setFeeUpdatedAt(reset.updatedAt);
    recordDemoAudit('reset_fees', 'school-live-fee-schedule');
    setStatusBanner({ tone: 'success', text: 'Fee schedule reset to canonical defaults (₹14,000 – ₹32,000).' });
  };

  const recordDemoAudit = (action, target_id, details = {}) => {
    setAuditLogs((prev) => [
      { id: `aud-${Date.now()}`, actor_user_id: 'admin-demo', action, target_type: 'document', target_id, details, created_at: new Date().toISOString() },
      ...prev,
    ]);
  };

  const handleCreateDoc = async (e) => {
    e.preventDefault();
    if (liveConnected) {
      try {
        await adminFetch('/api/admin/rag/documents', { method: 'POST', body: JSON.stringify(docForm) });
        await loadLiveData();
        setAddModalOpen(false);
        setDocForm({ title: '', url: '/documents', category: 'approved_documents', section: 'Approved Knowledge', content: '' });
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    const newId = `mgr-demo-${Date.now()}`;
    setManagedDocs((prev) => [
      { document_id: newId, ...docForm, source_type: 'manual', status: 'draft', chunk_count: 0, updated_date: '2026-12-19', content_text: docForm.content },
      ...prev,
    ]);
    recordDemoAudit('create', newId, { title: docForm.title, status: 'draft' });
    setAddModalOpen(false);
    setDocForm({ title: '', url: '/documents', category: 'approved_documents', section: 'Approved Knowledge', content: '' });
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    if (liveConnected) {
      const fd = new FormData();
      fd.append('file', uploadFile);
      if (uploadMeta.title) fd.append('title', uploadMeta.title);
      fd.append('url', uploadMeta.url);
      fd.append('category', uploadMeta.category);
      fd.append('section', uploadMeta.section);
      try {
        await adminFetch('/api/admin/rag/documents/upload', { method: 'POST', body: fd });
        await loadLiveData();
        setUploadModalOpen(false);
        setUploadFile(null);
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    const newId = `upload-demo-${Date.now()}`;
    const ext = uploadFile.name.split('.').pop()?.toLowerCase();
    setManagedDocs((prev) => [
      {
        document_id: newId,
        title: uploadMeta.title || uploadFile.name,
        url: uploadMeta.url,
        category: uploadMeta.category,
        section: uploadMeta.section,
        source_type: ext === 'pdf' ? 'pdf' : 'text',
        status: 'draft',
        chunk_count: 0,
        updated_date: '2026-12-19',
        content_text: `Preview placeholder for uploaded file "${uploadFile.name}" (${Math.round(uploadFile.size / 1024)} KB). Connect live admin API for server-side PDF/UTF-8 extraction.`,
      },
      ...prev,
    ]);
    recordDemoAudit('create', newId, { filename: uploadFile.name, status: 'draft' });
    setUploadModalOpen(false);
    setUploadFile(null);
  };

  const handlePreview = async (doc) => {
    if (liveConnected) {
      try {
        const res = await adminFetch(`/api/admin/rag/documents/${doc.document_id}/preview`);
        setPreviewDoc(res);
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    setPreviewDoc({
      ...doc,
      extracted_content: doc.content_text || 'No preview available.',
      estimated_tokens: Math.ceil(((doc.content_text || '').split(/\s+/).length || 1) * 1.3),
      estimated_chunks: 1,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editDoc) return;
    if (liveConnected) {
      try {
        await adminFetch(`/api/admin/rag/documents/${editDoc.document_id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: editDoc.title,
            url: editDoc.url,
            category: editDoc.category,
            section: editDoc.section,
          }),
        });
        await loadLiveData();
        setEditDoc(null);
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    setManagedDocs((prev) =>
      prev.map((d) => (d.document_id === editDoc.document_id ? { ...d, title: editDoc.title, url: editDoc.url, category: editDoc.category, section: editDoc.section } : d))
    );
    recordDemoAudit('edit_metadata', editDoc.document_id, { title: editDoc.title });
    setEditDoc(null);
  };

  const handleWorkflowAction = async (docId, action) => {
    if (liveConnected) {
      try {
        const method = action === 'delete' ? 'DELETE' : 'POST';
        const suffix = action === 'delete' ? '' : `/${action}`;
        await adminFetch(`/api/admin/rag/documents/${docId}${suffix}`, { method });
        await loadLiveData();
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    if (action === 'approve') {
      setManagedDocs((prev) => prev.map((d) => (d.document_id === docId ? { ...d, status: 'approved' } : d)));
    } else if (action === 'publish' || action === 'reindex') {
      setManagedDocs((prev) => prev.map((d) => (d.document_id === docId ? { ...d, status: 'published', chunk_count: Math.max(1, d.chunk_count) } : d)));
    } else if (action === 'delete') {
      setManagedDocs((prev) => prev.filter((d) => d.document_id !== docId));
    }
    recordDemoAudit(action, docId);
  };

  const handleCreateFaq = async (e) => {
    e.preventDefault();
    if (liveConnected) {
      try {
        await adminFetch('/api/admin/rag/faqs', { method: 'POST', body: JSON.stringify(faqForm) });
        await loadLiveData();
        setFaqModalOpen(false);
        setFaqForm({ question: '', answer: '', category: 'faq', url: '/faq' });
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    const newId = `faq-demo-${Date.now()}`;
    setManagedDocs((prev) => [
      {
        document_id: newId,
        title: faqForm.question,
        url: faqForm.url,
        category: faqForm.category,
        section: 'FAQ',
        source_type: 'faq',
        status: 'draft',
        chunk_count: 0,
        updated_date: '2026-12-19',
        content_text: `## ${faqForm.question}\n\n${faqForm.answer}`,
      },
      ...prev,
    ]);
    recordDemoAudit('faq_upsert', newId, { question: faqForm.question });
    setFaqModalOpen(false);
    setFaqForm({ question: '', answer: '', category: 'faq', url: '/faq' });
  };

  const handleSync = async () => {
    setLoading(true);
    try {
      if (liveConnected) {
        const res = await adminFetch('/api/admin/rag/sync', { method: 'POST', body: JSON.stringify({ reset: false }) });
        setSyncResult(res);
        await loadLiveData();
      } else {
        setSyncResult({
          job_id: `sync-demo-${Date.now()}`,
          status: 'completed',
          documents_processed: indexedDocs.length,
          chunks_added: 0,
          chunks_updated: 0,
          chunks_skipped: overview.total_chunks,
          chunks_removed: 0,
          errors: [],
        });
        recordDemoAudit('sync', 'kalvinet_knowledge', { demo: true });
      }
    } catch (err) {
      setStatusBanner({ tone: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleTestQuery = async (e) => {
    e.preventDefault();
    if (!testQueryText.trim()) return;
    if (liveConnected) {
      try {
        const res = await adminFetch('/api/admin/rag/test-query', {
          method: 'POST',
          body: JSON.stringify({ query: testQueryText, top_k: 4 }),
        });
        setTestResult(res);
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    setTestResult({
      query: testQueryText,
      insufficient_context: false,
      hits: [
        {
          chunk_id: 'school-admissions-fees::chunk-0000',
          score: 0.84,
          content: 'Foundation (LKG & UKG) annual tuition is ₹14,000; Primary (1–5) ₹18,000; Middle (6–8) ₹22,000; SSLC (9–10) ₹26,000; HSC (11–12) ₹32,000.',
          metadata: { page_title: 'Admissions & Fee Schedule', url: '/admissions', section: 'Admissions & INR Fees' },
        },
      ],
    });
  };

  const handleResolveUnanswered = async (id) => {
    if (liveConnected) {
      try {
        await adminFetch(`/api/admin/rag/unanswered/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ resolution_note: 'Reviewed by admin' }),
        });
        await loadLiveData();
      } catch (err) {
        setStatusBanner({ tone: 'error', text: err.message });
      }
      return;
    }
    setUnanswered((prev) => prev.map((u) => (u.id === id ? { ...u, resolved: true, resolution_note: 'Reviewed (Demo)' } : u)));
    recordDemoAudit('review_unanswered', id);
  };

  const filteredManaged = managedDocs.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const faqRows = managedDocs.filter((d) => d.source_type === 'faq');

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Kalvi AI Knowledge Management
            </h1>
            <Badge tone={liveConnected ? 'success' : 'accent'}>
              {liveConnected ? 'Live Admin API' : 'Demo Preview'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage approved RAG documents, PDF/text uploads, approval-to-publish workflow, FAQs, sync jobs, and audit logs.
          </p>
        </div>

        {/* Optional Admin Bearer Token Connector (never hardcoded in React!) */}
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-2xs sm:w-auto">
          <Lock className="ml-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <label htmlFor="admin-rag-token" className="sr-only">
            Admin Bearer Token
          </label>
          <input
            id="admin-rag-token"
            type="password"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            placeholder="Admin JWT Bearer Token"
            className="min-h-[34px] min-w-0 flex-1 rounded-lg border border-border bg-background px-2.5 text-xs focus:border-secondary focus:outline-none sm:w-48 sm:flex-none"
          />
          <Button size="sm" variant="primary" onClick={loadLiveData} disabled={loading || !adminToken.trim()}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Connect
          </Button>
        </div>
      </div>

      {statusBanner && (
        <div
          role="status"
          className={cn(
            'rounded-xl border px-4 py-2.5 text-xs font-medium',
            statusBanner.tone === 'success'
              ? 'border-success/30 bg-success-soft text-success'
              : 'border-destructive/30 bg-destructive-soft text-destructive'
          )}
        >
          {statusBanner.text}
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase text-muted-foreground">Indexed Pages</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-primary">
            {overview.indexed_documents_count}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase text-muted-foreground">ChromaDB Chunks</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-secondary">
            {overview.total_chunks}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase text-muted-foreground">Pending Approval</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-accent">
            {overview.pending_approval_count}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase text-muted-foreground">Unanswered Open</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
            {overview.open_unanswered_count}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-bold uppercase text-muted-foreground">Last Sync</p>
          <p className="mt-1 font-display text-sm font-bold text-foreground">
            {overview.last_sync ? overview.last_sync.started_at.slice(0, 10) : 'Never'}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Status: {overview.last_sync?.status || 'idle'}
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-2" role="tablist" aria-label="Knowledge Management Sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                active
                  ? 'bg-primary text-white shadow-2xs'
                  : 'border border-border bg-surface text-foreground hover:bg-muted'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 0: Live Fee Structure (Instant Website + Kalvi AI RAG Sync) */}
      {activeTab === 'fees' && (
        <Card role="tabpanel" className="min-w-0 space-y-5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Live INR Fee Structure (Single Source of Truth)
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Any fee update saved here immediately updates Course Comparison, Admissions Fee Schedule, and Kalvi AI answers (and re-indexes ChromaDB when connected to FastAPI).
              </p>
              {feeUpdatedAt && (
                <p className="mt-1 text-[11px] font-medium text-secondary">
                  Last synced: {feeUpdatedAt.slice(0, 19).replace('T', ' ')} UTC
                </p>
              )}
            </div>
            <Button size="sm" variant="outline" onClick={handleResetFees}>
              Reset Defaults
            </Button>
          </div>

          <form onSubmit={handleSaveLiveFees} className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Grade Band</th>
                    <th className="px-4 py-3">Annual Tuition (INR)</th>
                    <th className="px-4 py-3">Per Term ×3 (INR)</th>
                    <th className="px-4 py-3">Books &amp; Kit (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {feeDraft.map((row, idx) => (
                    <tr key={row.bandId}>
                      <td className="px-4 py-3 font-semibold text-foreground">{row.label}</td>
                      <td className="px-4 py-2.5">
                        <input
                          type="number"
                          min="0"
                          step="500"
                          aria-label={`${row.label} annual fee INR`}
                          value={row.annualFee}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setFeeDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, annualFee: val } : item))
                            );
                          }}
                          className="min-h-[36px] w-32 rounded-lg border border-border-strong bg-background px-2.5 font-mono text-xs focus:border-secondary focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="number"
                          min="0"
                          step="100"
                          aria-label={`${row.label} term fee INR`}
                          value={row.termFee}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setFeeDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, termFee: val } : item))
                            );
                          }}
                          className="min-h-[36px] w-28 rounded-lg border border-border-strong bg-background px-2.5 font-mono text-xs focus:border-secondary focus:outline-none"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="number"
                          min="0"
                          step="100"
                          aria-label={`${row.label} kit fee INR`}
                          value={row.kitFee}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setFeeDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, kitFee: val } : item))
                            );
                          }}
                          className="min-h-[36px] w-28 rounded-lg border border-border-strong bg-background px-2.5 font-mono text-xs focus:border-secondary focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button type="submit" variant="primary" disabled={loading}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Save &amp; Sync to Website + Kalvi AI
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* TAB 1: Documents & Uploads */}
      {activeTab === 'documents' && (
        <div role="tabpanel" className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search managed documents..."
                className="min-h-[40px] w-full rounded-xl border border-border-strong bg-surface pl-9 pr-3 text-sm focus:border-secondary focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setUploadModalOpen(true)}>
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload PDF / TXT
              </Button>
              <Button variant="primary" size="sm" onClick={() => setAddModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Document
              </Button>
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="border-b border-border bg-background px-5 py-3">
              <h2 className="font-display text-sm font-bold text-foreground">
                Managed Knowledge Documents (Approval &rarr; Publish Workflow)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Title &amp; Route</th>
                    <th className="px-4 py-3">Type / Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Chunks</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredManaged.map((d) => (
                    <tr key={d.document_id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{d.title}</p>
                        <p className="text-[11px] text-muted-foreground">{d.url}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="uppercase">{d.source_type}</span> &bull; {d.category}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={STATUS_TONE[d.status] || 'muted'}>{d.status}</Badge>
                      </td>
                      <td className="px-4 py-3 font-mono">{d.chunk_count}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button type="button" onClick={() => handlePreview(d)} aria-label={`Preview ${d.title}`} className="cursor-pointer rounded-lg border border-border p-1.5 hover:bg-muted">
                            <Eye className="h-3.5 w-3.5 text-primary" />
                          </button>
                          <button type="button" onClick={() => setEditDoc({ ...d })} aria-label={`Edit ${d.title}`} className="cursor-pointer rounded-lg border border-border p-1.5 hover:bg-muted">
                            <Pencil className="h-3.5 w-3.5 text-secondary" />
                          </button>
                          {d.status === 'draft' && (
                            <Button size="sm" variant="outline" onClick={() => handleWorkflowAction(d.document_id, 'approve')}>
                              Approve
                            </Button>
                          )}
                          {d.status === 'approved' && (
                            <Button size="sm" variant="primary" onClick={() => handleWorkflowAction(d.document_id, 'publish')}>
                              Publish
                            </Button>
                          )}
                          {d.status === 'published' && (
                            <Button size="sm" variant="outline" onClick={() => handleWorkflowAction(d.document_id, 'reindex')}>
                              Re-index
                            </Button>
                          )}
                          <button type="button" onClick={() => handleWorkflowAction(d.document_id, 'delete')} aria-label={`Delete ${d.title}`} className="cursor-pointer rounded-lg border border-border p-1.5 hover:bg-destructive-soft">
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="overflow-hidden p-0">
            <div className="flex items-center gap-2 border-b border-border bg-background px-5 py-3">
              <Database className="h-4 w-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-foreground">
                Indexed Public Website Sources (Persistent ChromaDB)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Page Title</th>
                    <th className="px-4 py-3">URL</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Chunks</th>
                    <th className="px-4 py-3">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {indexedDocs.map((row) => (
                    <tr key={row.document_id}>
                      <td className="px-4 py-2.5 font-semibold text-foreground">{row.page_title}</td>
                      <td className="px-4 py-2.5 font-mono text-secondary">{row.url}</td>
                      <td className="px-4 py-2.5">{row.category}</td>
                      <td className="px-4 py-2.5 font-mono">{row.chunks}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{row.updated_date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: FAQs */}
      {activeTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">Managed FAQs</h2>
            <Button size="sm" variant="primary" onClick={() => setFaqModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add FAQ
            </Button>
          </div>
          <div className="grid gap-3">
            {faqRows.length === 0 ? (
              <Card className="p-6 text-center text-sm text-muted-foreground">No managed FAQs yet.</Card>
            ) : (
              faqRows.map((faq) => (
                <Card key={faq.document_id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">{faq.title}</p>
                      <Badge tone={STATUS_TONE[faq.status] || 'muted'}>{faq.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{faq.url} &bull; {faq.category}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {faq.status === 'draft' && (
                      <Button size="sm" variant="outline" onClick={() => handleWorkflowAction(faq.document_id, 'approve')}>Approve</Button>
                    )}
                    {faq.status === 'approved' && (
                      <Button size="sm" variant="primary" onClick={() => handleWorkflowAction(faq.document_id, 'publish')}>Publish</Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => handleWorkflowAction(faq.document_id, 'delete')}>Delete</Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Sync & Test Playground */}
      {activeTab === 'sync' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4 p-5">
            <h2 className="font-display text-base font-bold text-foreground">Website Content Synchronization</h2>
            <p className="text-xs text-muted-foreground">
              Incrementally extracts approved public React sources &amp; published documents into persistent ChromaDB using SHA-256 duplicate detection.
            </p>
            <Button variant="primary" onClick={handleSync} disabled={loading}>
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} aria-hidden="true" />
              Trigger Synchronization
            </Button>
            {(syncResult || overview.last_sync) && (
              <div className="rounded-xl border border-border bg-background p-4 text-xs">
                <p className="font-bold text-foreground">
                  Job: {(syncResult || overview.last_sync).job_id} ({(syncResult || overview.last_sync).status})
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-muted-foreground">
                  <span>Docs Processed: {(syncResult || overview.last_sync).documents_processed}</span>
                  <span>Added: {(syncResult || overview.last_sync).chunks_added}</span>
                  <span>Updated: {(syncResult || overview.last_sync).chunks_updated}</span>
                  <span>Skipped Dupes: {(syncResult || overview.last_sync).chunks_skipped}</span>
                  <span>Removed Stale: {(syncResult || overview.last_sync).chunks_removed}</span>
                </div>
                {((syncResult || overview.last_sync).errors || []).length > 0 && (
                  <p className="mt-2 text-destructive">Errors: {(syncResult || overview.last_sync).errors.join('; ')}</p>
                )}
              </div>
            )}
          </Card>

          <Card className="space-y-4 p-5">
            <h2 className="font-display text-base font-bold text-foreground">Knowledge Base Test Playground</h2>
            <form onSubmit={handleTestQuery} className="flex gap-2">
              <input
                value={testQueryText}
                onChange={(e) => setTestQueryText(e.target.value)}
                placeholder="Ask a school-specific test question..."
                className="min-h-[40px] flex-1 rounded-xl border border-border-strong bg-background px-3 text-xs focus:border-secondary focus:outline-none"
              />
              <Button type="submit" size="sm" variant="primary">
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Test
              </Button>
            </form>
            {testResult && (
              <div className="space-y-2.5">
                {testResult.insufficient_context ? (
                  <p className="rounded-xl border border-accent/40 bg-accent-soft p-3 text-xs font-medium text-foreground">
                    Insufficient context — Kalvi AI would return the safe grounded fallback.
                  </p>
                ) : (
                  testResult.hits.map((h) => (
                    <div key={h.chunk_id} className="rounded-xl border border-border bg-background p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-primary">{h.metadata?.page_title}</span>
                        <Badge tone="success">Score: {h.score}</Badge>
                      </div>
                      <p className="mt-1 text-[11px] font-mono text-secondary">{h.metadata?.url}</p>
                      <p className="mt-1.5 text-foreground">{h.content}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: Unanswered & Feedback */}
      {activeTab === 'review' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-3 p-5">
            <h2 className="font-display text-base font-bold text-foreground">
              Unanswered School Questions (PII-Redacted)
            </h2>
            {unanswered.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-3 text-xs">
                <div>
                  <p className="font-medium text-foreground">{item.question}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {item.language} &bull; {item.created_at.slice(0, 10)}
                  </p>
                </div>
                {item.resolved ? (
                  <Badge tone="success">Resolved</Badge>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => handleResolveUnanswered(item.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Resolve
                  </Button>
                )}
              </div>
            ))}
          </Card>

          <Card className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-foreground">
                Redacted Chatbot Feedback
              </h2>
              <div className="flex gap-2 text-xs">
                <Badge tone="success">Up: {overview.feedback_summary.up}</Badge>
                <Badge tone="destructive">Down: {overview.feedback_summary.down}</Badge>
              </div>
            </div>
            {feedback.map((f) => (
              <div key={f.feedback_id} className="rounded-xl border border-border bg-background p-3 text-xs">
                <div className="flex items-center justify-between">
                  <Badge tone={f.rating === 'up' ? 'success' : 'destructive'}>{f.rating}</Badge>
                  <span className="text-[11px] text-muted-foreground">{f.created_at.slice(0, 10)}</span>
                </div>
                <p className="mt-1.5 text-foreground">{f.comment_redacted || '(No comment)'}</p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* TAB 5: Audit Log */}
      {activeTab === 'audit' && (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-2.5 text-muted-foreground">{log.created_at.slice(0, 19).replace('T', ' ')}</td>
                    <td className="px-4 py-2.5 font-mono">{log.actor_user_id}</td>
                    <td className="px-4 py-2.5"><Badge tone="accent">{log.action}</Badge></td>
                    <td className="px-4 py-2.5 font-mono">{log.target_id}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{JSON.stringify(log.details)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Document Modal */}
      <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add Approved Knowledge Document (Draft)">
        <form onSubmit={handleCreateDoc} className="space-y-3">
          <input required value={docForm.title} onChange={(e) => setDocForm((p) => ({ ...p, title: e.target.value }))} placeholder="Document title" className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={docForm.url} onChange={(e) => setDocForm((p) => ({ ...p, url: e.target.value }))} placeholder="/documents/..." className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
            <input required value={docForm.category} onChange={(e) => setDocForm((p) => ({ ...p, category: e.target.value }))} placeholder="Category" className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
          </div>
          <textarea required rows={5} value={docForm.content} onChange={(e) => setDocForm((p) => ({ ...p, content: e.target.value }))} placeholder="Approved factual content (requires Approval + Publish before entering chatbot)" className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm" />
          <Button type="submit" variant="primary" className="w-full">Save as Draft</Button>
        </form>
      </Modal>

      {/* Upload PDF / TXT Modal */}
      <Modal open={uploadModalOpen} onClose={() => setUploadModalOpen(false)} title="Upload PDF / TXT / MD Document (Draft)">
        <form onSubmit={handleUploadDoc} className="space-y-3">
          <p className="text-xs text-muted-foreground">Allowed: .pdf, .txt, .md (max 5 MB). Magic-byte/UTF-8 checked server-side; saved as Draft until approved &amp; published.</p>
          <input required type="file" accept=".pdf,.txt,.md" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} className="w-full rounded-xl border border-border-strong bg-background p-2 text-xs" />
          <input value={uploadMeta.title} onChange={(e) => setUploadMeta((p) => ({ ...p, title: e.target.value }))} placeholder="Optional display title" className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
          <input value={uploadMeta.category} onChange={(e) => setUploadMeta((p) => ({ ...p, category: e.target.value }))} placeholder="Category" className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
          <Button type="submit" variant="primary" className="w-full" disabled={!uploadFile}>Upload &amp; Extract as Draft</Button>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc ? `Preview: ${previewDoc.title}` : ''}>
        {previewDoc && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <Badge tone={STATUS_TONE[previewDoc.status] || 'muted'}>{previewDoc.status}</Badge>
              <Badge tone="muted">~{previewDoc.estimated_tokens} tokens</Badge>
              <Badge tone="muted">~{previewDoc.estimated_chunks} chunks</Badge>
            </div>
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border bg-background p-3 font-sans leading-relaxed text-foreground">
              {previewDoc.extracted_content}
            </pre>
          </div>
        )}
      </Modal>

      {/* Edit Metadata Modal */}
      <Modal open={Boolean(editDoc)} onClose={() => setEditDoc(null)} title="Edit Document Metadata">
        {editDoc && (
          <form onSubmit={handleSaveEdit} className="space-y-3">
            <input required value={editDoc.title} onChange={(e) => setEditDoc((p) => ({ ...p, title: e.target.value }))} className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
            <input required value={editDoc.url} onChange={(e) => setEditDoc((p) => ({ ...p, url: e.target.value }))} className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
            <input required value={editDoc.category} onChange={(e) => setEditDoc((p) => ({ ...p, category: e.target.value }))} className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
            <input required value={editDoc.section} onChange={(e) => setEditDoc((p) => ({ ...p, section: e.target.value }))} className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
            <Button type="submit" variant="primary" className="w-full">Save Metadata</Button>
          </form>
        )}
      </Modal>

      {/* Add FAQ Modal */}
      <Modal open={faqModalOpen} onClose={() => setFaqModalOpen(false)} title="Add FAQ (Draft)">
        <form onSubmit={handleCreateFaq} className="space-y-3">
          <input required value={faqForm.question} onChange={(e) => setFaqForm((p) => ({ ...p, question: e.target.value }))} placeholder="FAQ Question" className="min-h-[40px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm" />
          <textarea required rows={4} value={faqForm.answer} onChange={(e) => setFaqForm((p) => ({ ...p, answer: e.target.value }))} placeholder="Approved factual answer" className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm" />
          <Button type="submit" variant="primary" className="w-full">Save FAQ as Draft</Button>
        </form>
      </Modal>
    </div>
  );
}

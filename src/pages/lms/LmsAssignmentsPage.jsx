import { useState } from 'react';
import { UploadCloud, CheckCircle2, MessageCircleQuestion, FileText } from 'lucide-react';
import { LMS_INITIAL_ASSIGNMENTS, LMS_INITIAL_DOUBTS } from '@/mockData/lmsData';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

export function LmsAssignmentsPage() {
  const [assignments, setAssignments] = useState(LMS_INITIAL_ASSIGNMENTS);
  const [statusFilter, setStatusFilter] = useState('All');
  const [submittingAsg, setSubmittingAsg] = useState(null);
  const [fileLabel, setFileLabel] = useState('');
  const [submissionNote, setSubmissionNote] = useState('');

  // Doubt Clarification state
  const [doubts, setDoubts] = useState(LMS_INITIAL_DOUBTS);
  const [doubtSubject, setDoubtSubject] = useState('Science');
  const [doubtQuestion, setDoubtQuestion] = useState('');

  const filtered =
    statusFilter === 'All'
      ? assignments
      : assignments.filter((a) => a.status === statusFilter);

  const handleConfirmSubmission = (e) => {
    e.preventDefault();
    if (!submittingAsg) return;
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === submittingAsg.id
          ? {
              ...a,
              status: 'Submitted',
              submittedFile: fileLabel || 'sample-homework.pdf',
              feedback: 'Submitted in demonstration session; awaiting educator review.',
            }
          : a
      )
    );
    setSubmittingAsg(null);
    setFileLabel('');
    setSubmissionNote('');
  };

  const handleAskDoubt = (e) => {
    e.preventDefault();
    if (!doubtQuestion.trim()) return;
    setDoubts((prev) => [
      {
        id: `d-${Date.now()}`,
        subject: doubtSubject,
        chapter: 'General Doubt',
        question: doubtQuestion.trim(),
        answer: 'Logged in demonstration queue (real-time teacher messaging requires backend integration).',
        status: 'Pending Review',
      },
      ...prev,
    ]);
    setDoubtQuestion('');
  };

  return (
    <div className="space-y-10">
      {/* Homework & Assignments */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-secondary">
              Homework & Submissions
            </p>
            <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              Assignments & Doubt Clarification
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending', 'Submitted', 'Graded'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-semibold',
                  statusFilter === st
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-surface text-foreground hover:bg-muted'
                )}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asg) => (
            <Card key={asg.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="primary">{asg.subject}</Badge>
                  <Badge
                    tone={
                      asg.status === 'Graded'
                        ? 'success'
                        : asg.status === 'Submitted'
                          ? 'secondary'
                          : 'accent'
                    }
                  >
                    {asg.status}
                  </Badge>
                </div>
                <h2 className="font-display text-base font-bold text-foreground">{asg.title}</h2>
                <p className="text-xs text-muted-foreground">{asg.instructions}</p>
                <p className="text-xs font-medium text-foreground">Due: {asg.dueIST}</p>
              </div>

              {asg.status === 'Pending' ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setSubmittingAsg(asg)}
                  className="w-full"
                >
                  <UploadCloud className="h-4 w-4" />
                  Submit Assignment
                </Button>
              ) : (
                <div className="rounded-xl bg-background p-3 text-xs">
                  {asg.score !== undefined && (
                    <p className="font-bold text-success">
                      Score: {asg.score} / {asg.maxMarks}
                    </p>
                  )}
                  <p className="mt-0.5 text-muted-foreground">{asg.feedback}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* Doubt Clarification Section */}
      <section className="grid gap-8 border-t border-border pt-8 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <MessageCircleQuestion className="h-5 w-5 text-secondary" />
            <h2 className="font-display text-lg font-bold text-foreground">
              Ask a Subject Doubt (Tamil / English)
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Submit a question for your educator. Responses appear in your doubt log once answered
            (simulated frontend preview).
          </p>
          <form onSubmit={handleAskDoubt} className="space-y-3">
            <div>
              <label htmlFor="doubt-sub" className="mb-1 block text-xs font-semibold">
                Subject
              </label>
              <select
                id="doubt-sub"
                value={doubtSubject}
                onChange={(e) => setDoubtSubject(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm"
              >
                <option>Tamil</option>
                <option>English</option>
                <option>Mathematics</option>
                <option>Science</option>
                <option>Social Science</option>
                <option>Computer Science</option>
              </select>
            </div>
            <div>
              <label htmlFor="doubt-q" className="mb-1 block text-xs font-semibold">
                Your Question
              </label>
              <textarea
                id="doubt-q"
                rows={3}
                value={doubtQuestion}
                onChange={(e) => setDoubtQuestion(e.target.value)}
                placeholder="Type your question in Tamil or English..."
                className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm"
                required
              />
            </div>
            <Button type="submit" variant="accent" className="w-full">
              Post Doubt (Demo)
            </Button>
          </form>
        </Card>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-foreground">
            Recent Doubt Clarifications
          </h2>
          {doubts.map((d) => (
            <Card key={d.id} className="space-y-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-secondary">
                  {d.subject} • {d.chapter}
                </span>
                <Badge tone={d.status === 'Answered' ? 'success' : 'neutral'}>{d.status}</Badge>
              </div>
              <p className="font-display text-sm font-bold text-foreground">{d.question}</p>
              <p className="rounded-xl bg-background p-3 text-xs text-muted-foreground">
                {d.answer}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Assignment Submission Modal */}
      <Modal
        open={Boolean(submittingAsg)}
        onClose={() => setSubmittingAsg(null)}
        title={`Submit: ${submittingAsg?.title || ''}`}
      >
        <form onSubmit={handleConfirmSubmission} className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Attach a sample file or choose the demonstration file below (no file is uploaded to an
            external server).
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-background px-4 py-2 text-xs font-semibold hover:bg-muted">
              <FileText className="h-4 w-4 text-secondary" />
              Select File
              <input
                type="file"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setFileLabel(f.name);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setFileLabel('kavin-science-worksheet-demo.pdf')}
              className="text-xs font-semibold text-secondary hover:underline"
            >
              Use Sample File
            </button>
          </div>
          {fileLabel && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-success">
              <CheckCircle2 className="h-4 w-4" />
              Attached: {fileLabel}
            </p>
          )}
          <div>
            <label htmlFor="asg-note" className="mb-1 block text-xs font-semibold">
              Note to Teacher (Optional)
            </label>
            <textarea
              id="asg-note"
              rows={3}
              value={submissionNote}
              onChange={(e) => setSubmissionNote(e.target.value)}
              placeholder="Optional comment..."
              className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSubmittingAsg(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Confirm Submission
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

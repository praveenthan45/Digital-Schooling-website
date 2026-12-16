import { useEffect, useState } from 'react';
import { Search, CheckCircle2, Clock, CircleDot } from 'lucide-react';
import { admissionsService } from '@/services/admissionsService';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export function ApplicationTrackingPanel({ initialRefId = '' }) {
  const [refId, setRefId] = useState(initialRefId || 'KN-2026-84210');
  const [record, setRecord] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const runLookup = async (idToFetch) => {
    const clean = String(idToFetch || '').trim();
    if (!clean) return;
    setLoading(true);
    const res = await admissionsService.trackApplication(clean);
    setRecord(res.data);
    setSearched(true);
    setLoading(false);
  };

  useEffect(() => {
    if (initialRefId) {
      setRefId(initialRefId);
      runLookup(initialRefId);
    }
  }, [initialRefId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runLookup(refId);
  };

  return (
    <Card className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Application Tracking
          </p>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Track Your Application Status (IST)
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Try sample IDs:</span>
          {['KN-2026-84210', 'KN-2026-51904'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setRefId(sample);
                runLookup(sample);
              }}
              className="rounded-md border border-border bg-background px-2.5 py-1 font-semibold text-primary hover:bg-muted"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            aria-label="Application Reference ID"
            value={refId}
            onChange={(e) => setRefId(e.target.value)}
            placeholder="Enter Application ID (e.g., KN-2026-84210)"
            className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background pl-10 pr-4 text-sm text-foreground focus:border-secondary focus:outline-none"
          />
        </div>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Checking...' : 'Check Status'}
        </Button>
      </form>

      {record ? (
        <div className="space-y-6 rounded-2xl border border-border bg-background p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="font-display text-lg font-bold text-foreground">
                {record.applicationId} — {record.studentLabel}
              </p>
              <p className="text-xs text-muted-foreground">
                {record.district} • {record.curriculum} • Submitted: {record.submittedAtIST}
              </p>
            </div>
            <Badge tone="primary">Simulated Tracker</Badge>
          </div>

          {/* Professional Application Status Timeline */}
          <ol className="space-y-4">
            {record.timeline.map((item) => {
              const isDone = item.status === 'completed';
              const isCurrent = item.status === 'current';
              return (
                <li key={item.stage} className="flex items-start gap-4">
                  <div
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
                      isDone && 'border-success bg-success-soft text-success',
                      isCurrent && 'border-secondary bg-secondary-soft text-secondary',
                      !isDone && !isCurrent && 'border-border bg-surface text-muted-foreground'
                    )}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : isCurrent ? (
                      <CircleDot className="h-4 w-4" />
                    ) : (
                      <Clock className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-sm font-bold text-foreground">{item.stage}</p>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {item.dateIST}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.note}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        searched &&
        !loading && (
          <p className="rounded-xl border border-border bg-background p-4 text-center text-sm text-muted-foreground">
            No demonstration record found for <strong>{refId}</strong>. Try one of the sample IDs
            above or submit the 8-step application wizard.
          </p>
        )
      )}
    </Card>
  );
}

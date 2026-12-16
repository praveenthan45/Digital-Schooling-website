import { useState } from 'react';
import { FileDown, CheckCircle2 } from 'lucide-react';
import { academicService } from '@/services/academicService';
import { Button } from '@/components/ui/Button';

export function DownloadableResources({ resources = [] }) {
  const [downloadedId, setDownloadedId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handleDownload = async (res) => {
    const response = await academicService.downloadResource(res);
    setDownloadedId(res.id);
    setStatusMsg(response.data.message);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {resources.map((res) => {
          const isDone = downloadedId === res.id;
          return (
            <div
              key={res.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                  {res.type} • {res.format}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-foreground">{res.title}</p>
              </div>
              <Button
                variant={isDone ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => handleDownload(res)}
                className="shrink-0"
              >
                {isDone ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Ready
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    Preview
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </div>

      {statusMsg && (
        <p className="rounded-xl border border-success/25 bg-success-soft px-4 py-2.5 text-xs font-medium text-success">
          {statusMsg}
        </p>
      )}
    </div>
  );
}

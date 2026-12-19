import { useState } from 'react';
import { GRADE_BANDS } from '@/mockData/programs';
import { STAGE_DETAILS } from '@/mockData/academicDiscovery';
import { useLiveFeeSchedule } from '@/services/feeScheduleStore';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function CourseComparison() {
  const [selectedIds, setSelectedIds] = useState(['primary', 'middle', 'hsc']);
  const { fees: liveFees } = useLiveFeeSchedule();
  const feeMap = Object.fromEntries(liveFees.map((f) => [f.bandId, f.annualFee]));

  const toggleStage = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const compared = GRADE_BANDS.filter((b) => selectedIds.includes(b.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Course Comparison
          </p>
          <h3 className="font-display text-2xl font-bold text-foreground">
            Compare Academic Stages Side-by-Side (Select up to 3)
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {GRADE_BANDS.map((b) => {
            const active = selectedIds.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleStage(b.id)}
                className={cn(
                  'min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors',
                  active
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-surface text-foreground hover:bg-muted'
                )}
              >
                {b.grades}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-border bg-muted/60">
            <tr>
              <th className="px-5 py-3.5 text-xs font-bold uppercase text-muted-foreground">
                Feature
              </th>
              {compared.map((b) => (
                <th key={b.id} className="px-5 py-3.5 font-display text-sm font-bold text-primary">
                  {b.title} ({b.grades})
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-5 py-3.5 font-semibold text-foreground">Instruction Language</td>
              {compared.map((b) => (
                <td key={b.id} className="px-5 py-3.5 text-muted-foreground">
                  {b.teachingLanguage}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3.5 font-semibold text-foreground">IST Live Hours</td>
              {compared.map((b) => (
                <td key={b.id} className="px-5 py-3.5 text-muted-foreground">
                  {b.istHours}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3.5 font-semibold text-foreground">Assessment Model</td>
              {compared.map((b) => (
                <td key={b.id} className="px-5 py-3.5 text-muted-foreground">
                  {STAGE_DETAILS[b.id]?.assessments}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3.5 font-semibold text-foreground">Annual Tuition (INR)</td>
              {compared.map((b) => (
                <td key={b.id} className="px-5 py-3.5 font-display font-bold text-primary">
                  {formatINR(feeMap[b.id] ?? b.annualFeeINR)}/yr
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

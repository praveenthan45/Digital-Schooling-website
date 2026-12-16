import { useState } from 'react';
import { Clock } from 'lucide-react';
import { DAY_IN_LIFE_SCHEDULES } from '@/mockData/homeSections';
import { cn } from '@/utils/cn';

export function DayInLifeSection() {
  const [track, setTrack] = useState('primary');
  const current = DAY_IN_LIFE_SCHEDULES[track];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Daily Student Rhythm
          </p>
          <h2 className="font-display text-3xl font-bold text-foreground">
            A Day in the Life of a Student (IST)
          </h2>
          <p className="text-base text-muted-foreground">{current.summary}</p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-surface p-1">
          {Object.entries(DAY_IN_LIFE_SCHEDULES).map(([key, val]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTrack(key)}
              className={cn(
                'min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors',
                track === key
                  ? 'bg-primary text-on-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {val.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {current.slots.map((slot) => (
          <div
            key={slot.time}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary">
                <Clock className="h-3.5 w-3.5" />
                {slot.time}
              </span>
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground">
                {slot.mode}
              </span>
            </div>
            <h3 className="mt-3 font-display text-base font-bold text-foreground">{slot.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

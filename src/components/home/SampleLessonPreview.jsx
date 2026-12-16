import { useState } from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

const SAMPLE_UNITS = [
  {
    id: 'maths',
    label: 'Class 6 Maths: Fractions',
    tamilExplanation:
      'ஒரு முழுப் பொருளை சம பாகங்களாகப் பிரிக்கும்போது கிடைக்கும் பகுதியே பின்னம் (Fraction) ஆகும். மேலுள்ள எண் தொகுதி (Numerator), கீழுள்ள எண் பகுதி (Denominator).',
    englishTerms: ['Numerator (தொகுதி)', 'Denominator (பகுதி)', 'Equivalent Fractions (சமான பின்னங்கள்)'],
    practicePrompt: 'If a dosa is cut into 4 equal pieces and you eat 1 piece, the fraction eaten is 1/4.',
  },
  {
    id: 'science',
    label: 'Class 8 Science: Light & Mirrors',
    tamilExplanation:
      'ஒளி ஒரு சமதளப் பரப்பில் பட்டுத் திரும்பும் நிகழ்வே ஒளி எதிரொளிப்பு (Reflection). படுகோணமும் (Angle of Incidence) எதிரொளிப்புக் கோணமும் எப்போதும் சமம்.',
    englishTerms: ['Angle of Incidence (படுகோணம்)', 'Reflection (எதிரொளிப்பு)', 'Plane Mirror (சமதள ஆடி)'],
    practicePrompt: 'Board Check: State the two laws of reflection with a neat ray diagram.',
  },
];

export function SampleLessonPreview() {
  const [unitIdx, setUnitIdx] = useState(0);
  const unit = SAMPLE_UNITS[unitIdx];

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-sm)] sm:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Sample Lesson Preview
          </p>
          <h2 className="font-display text-3xl font-bold text-foreground">
            See How Tamil-First Instruction Builds Real Clarity
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Students learn the intuition in natural Tamil first, then lock in English academic
            keywords required for Samacheer Kalvi exams.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {SAMPLE_UNITS.map((u, idx) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnitIdx(idx)}
                className={cn(
                  'min-h-[40px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors',
                  unitIdx === idx
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-background text-foreground hover:bg-muted'
                )}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-background p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-bold text-primary">
            <BookOpen className="h-4 w-4 text-accent" />
            <span>{unit.label} • Samacheer Kalvi</span>
          </div>

          <div className="rounded-xl bg-surface p-4 border border-border">
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              1. Concept Explained in Tamil
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground">{unit.tamilExplanation}</p>
          </div>

          <div className="rounded-xl bg-surface p-4 border border-border">
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              2. Bilingual Key Terms
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {unit.englishTerms.map((term) => (
                <span
                  key={term}
                  className="rounded-lg bg-primary-soft px-3 py-1 text-xs font-semibold text-primary"
                >
                  {term}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
            <p className="text-xs font-medium text-muted-foreground">{unit.practicePrompt}</p>
            <Button variant="outline" size="sm" to="/curriculum" className="shrink-0">
              Full Curriculum
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

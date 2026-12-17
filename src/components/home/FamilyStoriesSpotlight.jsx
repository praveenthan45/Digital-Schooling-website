import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import teacherLiveImg from '@/assets/images/teacher-live.jpg';
import teacherKarthikImg from '@/assets/images/teacher-karthik.jpg';
import { PLACEHOLDER_TESTIMONIALS } from '@/mockData/homeSections';
import { cn } from '@/utils/cn';

export function FamilyStoriesSpotlight() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PLACEHOLDER_TESTIMONIALS[activeIdx] || PLACEHOLDER_TESTIMONIALS[0];

  const handlePrev = () => {
    setActiveIdx((i) => (i === 0 ? PLACEHOLDER_TESTIMONIALS.length - 1 : i - 1));
  };

  const handleNext = () => {
    setActiveIdx((i) => (i === PLACEHOLDER_TESTIMONIALS.length - 1 ? 0 : i + 1));
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      {/* Left: Yellow-Accented Editorial Portrait + Educator Badge */}
      <div className="relative mx-auto w-full max-w-[340px] lg:col-span-4">
        <div
          aria-hidden="true"
          className="absolute -bottom-3 -left-3 h-4/5 w-full rounded-[36px] bg-[#FDE047]"
        />
        <div className="relative overflow-hidden rounded-[32px] border-4 border-white bg-white shadow-lg">
          <img
            src={teacherLiveImg}
            alt="South Indian educator supporting families in live Tamil-first classes"
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover object-top"
          />
        </div>
        <div className="absolute -right-3 -top-4 overflow-hidden rounded-2xl border-4 border-white bg-[#7DD3FC] p-1 shadow-md">
          <img
            src={teacherKarthikImg}
            alt="Mentor badge"
            loading="lazy"
            decoding="async"
            className="h-14 w-14 rounded-xl object-cover object-top"
          />
        </div>
      </div>

      {/* Right: Large Editorial Quote + Interactive Switcher */}
      <div className="space-y-5 lg:col-span-8">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-700">
            FAMILY VOICES • ILLUSTRATIVE PLACEHOLDER
          </p>
          <h2 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
            Why Families Love Us
          </h2>
        </div>

        <blockquote className="text-xl font-medium leading-relaxed text-foreground sm:text-2xl">
          “{current.quote}”
        </blockquote>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div>
            <p className="font-display text-sm font-bold text-foreground">{current.name}</p>
            <p className="text-xs italic text-muted-foreground">{current.role}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous family quote"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5 px-1">
              {PLACEHOLDER_TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`View quote ${idx + 1}`}
                  className={cn(
                    'h-2.5 cursor-pointer rounded-full transition-all',
                    idx === activeIdx ? 'w-6 bg-primary' : 'w-2.5 bg-slate-300'
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next family quote"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-muted"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { MonitorPlay, MessageSquare, CheckCircle2, Volume2 } from 'lucide-react';
import { CLASSROOM_DEMO_SCENES, TEACHER_PROFILES } from '@/mockData/homeSections';
import { PictureImage } from '@/components/ui/PictureImage';
import { cn } from '@/utils/cn';

export function LiveClassroomDemo({ teacherImage }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showEnglishBridge, setShowEnglishBridge] = useState(true);

  const scene = CLASSROOM_DEMO_SCENES[sceneIndex];
  const matchedTeacher = TEACHER_PROFILES.find((t) => t.name === scene.teacher);

  const handleSceneChange = (idx) => {
    setSceneIndex(idx);
    setSelectedOption(null);
  };

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-md)] sm:p-8">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Interactive Classroom Preview
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-foreground">
            Experience a Live Tamil-First Classroom
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {CLASSROOM_DEMO_SCENES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSceneChange(idx)}
              className={cn(
                'min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                sceneIndex === idx
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border bg-background text-foreground hover:bg-muted'
              )}
            >
              {item.subject}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Whiteboard & Concept */}
        <div className="space-y-4 rounded-2xl border border-border bg-primary p-6 text-white lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-accent">
              <MonitorPlay className="h-4 w-4" />
              <span>LIVE IST SESSION • {scene.subject}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowEnglishBridge(!showEnglishBridge)}
              className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20"
            >
              {showEnglishBridge ? 'Hide English Bridge' : 'Show English Bridge'}
            </button>
          </div>

          <h4 className="font-display text-xl font-bold text-white">{scene.topic}</h4>

          <div className="rounded-xl bg-white/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-accent">
              <Volume2 className="h-4 w-4" />
              <span>Teacher Explanation in Tamil</span>
            </div>
            <p className="text-base font-medium leading-relaxed text-white">{scene.tamilPrompt}</p>
          </div>

          {showEnglishBridge && (
            <div className="rounded-xl border border-white/15 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                English Exam Terminology & Concept Bridge
              </p>
              <p className="mt-1 text-sm text-slate-100">{scene.englishNote}</p>
            </div>
          )}
        </div>

        {/* Right: Teacher Feed + Interactive Student Poll */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-background">
            {matchedTeacher?.photo ? (
              <PictureImage
                avifSrc={matchedTeacher.photo.avif}
                webpSrc={matchedTeacher.photo.webp}
                fallbackSrc={matchedTeacher.photo.fallback}
                alt={`${scene.teacher} teaching live online`}
                className="h-44 w-full object-cover object-top"
              />
            ) : teacherImage ? (
              <img
                src={teacherImage}
                alt={`${scene.teacher} teaching live online`}
                loading="lazy"
                decoding="async"
                className="h-44 w-full object-cover object-top"
              />
            ) : (
              <div className="h-44 w-full bg-muted" />
            )}
            <div className="px-4 py-3">
              <p className="font-display text-sm font-bold text-foreground">{scene.teacher}</p>
              <p className="text-xs text-muted-foreground">Live Educator • Tamil & English</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-primary">
              <MessageSquare className="h-4 w-4 text-secondary" />
              <span>Quick Concept Check</span>
            </div>
            <p className="text-xs font-medium text-foreground">{scene.pollQuestion}</p>
            <div className="space-y-1.5">
              {scene.pollOptions.map((opt, idx) => {
                const isPicked = selectedOption === idx;
                const isCorrect = idx === scene.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedOption(idx)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors',
                      isPicked && isCorrect && 'border-success bg-success-soft text-success',
                      isPicked && !isCorrect && 'border-destructive bg-destructive-soft text-destructive',
                      !isPicked && 'border-border bg-surface text-foreground hover:bg-muted'
                    )}
                  >
                    <span>{opt}</span>
                    {isPicked && isCorrect && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

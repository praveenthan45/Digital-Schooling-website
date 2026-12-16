import { useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Hand,
  LogOut,
  Users,
  MessageSquare,
  FileText,
  StickyNote,
  Info,
  Play,
  Pause,
} from 'lucide-react';
import teacherLiveImg from '@/assets/images/teacher-live.jpg';
import {
  LMS_CLASSROOM_PARTICIPANTS,
  LMS_MODERATED_DISCUSSION,
} from '@/mockData/lmsData';
import { STAGE_DETAILS } from '@/mockData/academicDiscovery';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DownloadableResources } from '@/components/academics/DownloadableResources';
import { cn } from '@/utils/cn';

export function LmsClassroomPage() {
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [rightTab, setRightTab] = useState('discussion');
  const [notes, setNotes] = useState(
    '• Pressure = Force / Area (SI Unit: Pascal)\n• Tamil Concept: பரப்பளவு அதிகரித்தால் அழுத்தம் குறையும்.'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <div className="space-y-6">
      {/* Honest Integration Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-secondary/25 bg-secondary-soft p-4 text-xs text-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
        <span>
          <strong>Virtual Classroom Frontend Preview:</strong> This interface demonstrates the
          classroom layout, controls, and moderated discussion flow. Live video conferencing and
          real-time communication require backend WebRTC and LMS server integration.
        </span>
      </div>

      {/* Classroom Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">Class 8 Science</Badge>
            <Badge tone="success">Teaching Language: Tamil</Badge>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-foreground">
            Chapter 1: Force, Motion & Atmospheric Pressure
          </h1>
        </div>
        <Button variant="outline" size="sm" to="/lms">
          <LogOut className="h-4 w-4" />
          Leave Classroom
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Main Lesson Video Area + Classroom Controls + Lesson Resources */}
        <div className="space-y-5 lg:col-span-8">
          {/* Main Lesson Video Area */}
          <div className="overflow-hidden rounded-2xl border border-border bg-primary text-white shadow-[var(--shadow-md)]">
            <div className="relative aspect-video bg-slate-900">
              <img
                src={teacherLiveImg}
                alt="Educator presenting live lesson in Tamil"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top opacity-90"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-slate-950/75 px-3 py-1.5 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span>UI Preview • Tamil Instruction • 09:00 AM IST</span>
              </div>

              {/* Simulated Board Overlay */}
              <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-slate-950/80 p-3.5 backdrop-blur-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                  Lesson Board
                </p>
                <p className="mt-0.5 text-sm font-medium text-white">
                  “ஒரு பரப்பளவின் மீது செயல்படும் செங்குத்து விசையே அழுத்தம் (Pressure = Force / Area).”
                </p>
              </div>
            </div>

            {/* Classroom Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-primary px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isPlaying ? 'Pause Stream Preview' : 'Resume Preview'}
                </button>
                <button
                  type="button"
                  onClick={() => setMicOn(!micOn)}
                  aria-pressed={micOn}
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors',
                    micOn ? 'bg-secondary text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  )}
                >
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  {micOn ? 'Mic Active (UI)' : 'Mic Muted'}
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn(!camOn)}
                  aria-pressed={camOn}
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors',
                    camOn ? 'bg-secondary text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  )}
                >
                  {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  {camOn ? 'Camera On (UI)' : 'Camera Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setHandRaised(!handRaised)}
                  aria-pressed={handRaised}
                  className={cn(
                    'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors',
                    handRaised ? 'bg-accent text-on-accent' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  )}
                >
                  <Hand className="h-4 w-4" />
                  {handRaised ? 'Hand Raised' : 'Raise Hand'}
                </button>
              </div>
              <span className="text-xs text-slate-300">Session ID: CLS-SCI-08</span>
            </div>
          </div>

          {/* Teacher Information */}
          <Card className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Educator Information
              </p>
              <p className="font-display text-base font-bold text-foreground">
                Karthik Veerappan • M.Sc. (Physics), B.Ed.
              </p>
              <p className="text-xs text-muted-foreground">
                Tiruchirappalli • Primary Teaching Language: Tamil with English STEM terms
              </p>
            </div>
            <Badge tone="neutral">Samacheer Kalvi Class 8</Badge>
          </Card>

          {/* Lesson Resources */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-secondary" />
              <h2 className="font-display text-lg font-bold text-foreground">Lesson Resources</h2>
            </div>
            <DownloadableResources resources={STAGE_DETAILS.middle.resources} />
          </div>
        </div>

        {/* Right: Moderated Discussion, Participants & Personal Notes */}
        <Card className="flex flex-col justify-between p-4 lg:col-span-4">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-background p-1">
              {[
                { id: 'discussion', label: 'Discussion', icon: MessageSquare },
                { id: 'participants', label: 'Roster', icon: Users },
                { id: 'notes', label: 'Notes', icon: StickyNote },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRightTab(tab.id)}
                    className={cn(
                      'inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold',
                      rightTab === tab.id
                        ? 'bg-primary text-on-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {rightTab === 'discussion' && (
              <div className="space-y-3">
                <p className="rounded-lg bg-muted/60 px-3 py-2 text-[11px] text-muted-foreground">
                  Moderated Discussion Preview (Static demo messages; real-time chat requires
                  backend integration).
                </p>
                <div className="space-y-2.5">
                  {LMS_MODERATED_DISCUSSION.map((msg, i) => (
                    <div key={i} className="rounded-xl border border-border bg-background p-3 text-xs">
                      <div className="flex justify-between font-bold text-foreground">
                        <span>{msg.sender}</span>
                        <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{msg.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {rightTab === 'participants' && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  Class Roster ({LMS_CLASSROOM_PARTICIPANTS.length} Demo Entries)
                </p>
                {LMS_CLASSROOM_PARTICIPANTS.map((p) => (
                  <div
                    key={p.name}
                    className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{p.name}</p>
                      <p className="text-[11px] text-muted-foreground">{p.role}</p>
                    </div>
                    <Badge tone={p.status === 'Presenting' ? 'primary' : 'neutral'}>
                      {p.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            {rightTab === 'notes' && (
              <div className="space-y-3">
                <label htmlFor="class-notes" className="block text-xs font-semibold text-foreground">
                  Personal Lesson Notes (Session Only)
                </label>
                <textarea
                  id="class-notes"
                  rows={8}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setSavedNotice(false);
                  }}
                  className="w-full rounded-xl border border-border-strong bg-background p-3 text-xs leading-relaxed text-foreground focus:border-secondary focus:outline-none"
                />
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => setSavedNotice(true)}
                >
                  Save Notes to Session
                </Button>
                {savedNotice && (
                  <p className="text-center text-xs font-semibold text-success">
                    Notes saved in current session.
                  </p>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

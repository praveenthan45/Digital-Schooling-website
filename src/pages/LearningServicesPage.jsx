import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  Award,
  CheckCircle2,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  SUPPLEMENTARY_SERVICES,
  ECOSYSTEM_EVENTS_CALENDAR,
  INDIAN_SCHOLARSHIP_RESOURCES,
} from '@/mockData/supplementaryServices';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeroMedia } from '@/components/ui/PageHeroMedia';
import heroServicesJpg from '@/assets/images/hero-services-tutoring.jpg';
import heroServicesWebp from '@/assets/images/hero-services-tutoring.webp';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

export function LearningServicesPage() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [regEvent, setRegEvent] = useState(null);
  const [regName, setRegName] = useState('');
  const [regGrade, setRegGrade] = useState('Class 8');
  const [regDone, setRegDone] = useState(false);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPLEMENTARY_SERVICES.filter((s) => {
      const catOk = category === 'All' || s.category === category;
      const qOk =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, query]);

  const handleRegisterEvent = (e) => {
    e.preventDefault();
    if (!regName.trim()) return;
    setRegDone(true);
  };

  const closeEventModal = () => {
    setRegEvent(null);
    setRegName('');
    setRegDone(false);
  };

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Academics & Services', path: '/services' },
          { label: 'Supplementary Educational Services' },
        ]}
      />

      <div className="py-12 sm:py-16">
        <Container className="space-y-16">
          {/* Header */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Holistic Learning Ecosystem
              </p>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl lg:text-5xl">
                Supplementary Educational Services &amp; Student Enrichment
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Explore all 21 academic support, STEM, Tamil arts, career guidance, wellness, and
                summer learning modules—adapted for South Indian students and parents.
              </p>
              <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>
                  Child-Safe Ecosystem: All clubs, workshops, and events are faculty-moderated. No
                  unmoderated student messaging or public exposure of children&apos;s personal details.
                </span>
              </div>
            </div>
            <PageHeroMedia
              webpSrc={heroServicesWebp}
              fallbackSrc={heroServicesJpg}
              alt="South Indian educator conducting a 1-on-1 online doubt-clearing session"
            />
          </div>

          {/* Resource Filters */}
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services (e.g., tutoring, Tamil, NEET, bullying, summer)..."
                aria-label="Search supplementary services"
                className="min-h-[44px] w-full rounded-xl border border-border-strong bg-surface pl-10 pr-4 text-sm text-foreground focus:border-secondary focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
                    category === cat
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border bg-surface text-foreground hover:bg-muted'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 21 Services Grid */}
          {filteredServices.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((srv) => (
                <Card key={srv.id} hover className="flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="secondary">{srv.category}</Badge>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {srv.grades}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-foreground">{srv.title}</h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">{srv.tagline}</p>
                  </div>

                  <div className="space-y-3 border-t border-border pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Schedule / Fee</span>
                      <span className="font-semibold text-primary">{srv.feeNoteINR}</span>
                    </div>
                    <Link
                      to={`/services/${srv.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
                    >
                      View Service Details & Enquire
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="py-10 text-center text-sm text-muted-foreground">
              No matching services found. Try clearing your filter.
            </Card>
          )}

          {/* Calendar View & Event Registration */}
          <section className="space-y-6 border-t border-border pt-12">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                  IST Events Calendar
                </p>
                <h2 className="font-display text-2xl font-bold text-foreground">
                  Upcoming Virtual Events, Workshops & Competitions
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {ECOSYSTEM_EVENTS_CALENDAR.map((ev) => (
                <Card key={ev.id} className="flex flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="accent">{ev.type}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                        <Calendar className="h-3.5 w-3.5" />
                        {ev.date}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-foreground">{ev.title}</h3>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {ev.timeIST} • {ev.audience}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRegEvent(ev)}
                    className="w-full sm:w-auto"
                  >
                    Register for Event
                  </Button>
                </Card>
              ))}
            </div>
          </section>

          {/* Indian Scholarship Resources */}
          <section className="space-y-5 border-t border-border pt-12">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-accent" />
              <h2 className="font-display text-2xl font-bold text-foreground">
                Scholarship & Fee Concession Resources
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {INDIAN_SCHOLARSHIP_RESOURCES.map((sch) => (
                <Card key={sch.name} className="space-y-2 p-5">
                  <h3 className="font-display text-base font-bold text-foreground">{sch.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    <strong>Eligibility:</strong> {sch.eligibility}
                  </p>
                  <p className="text-xs font-semibold text-secondary">{sch.benefit}</p>
                </Card>
              ))}
            </div>
          </section>
        </Container>
      </div>

      {/* Event Registration Modal */}
      <Modal
        open={Boolean(regEvent)}
        onClose={closeEventModal}
        title={`Register: ${regEvent?.title || ''}`}
      >
        {regDone ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
            <h3 className="font-display text-lg font-bold text-foreground">
              Registration Confirmed (Demo)
            </h3>
            <p className="text-sm text-muted-foreground">
              Family seat reserved for <strong>{regEvent?.date}</strong> ({regEvent?.timeIST}).
            </p>
            <Button onClick={closeEventModal} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleRegisterEvent} className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Parent / Guardian registration only. No public child details are displayed.
            </p>
            <div>
              <label htmlFor="ev-reg-name" className="mb-1 block text-xs font-semibold">
                Parent / Guardian Name *
              </label>
              <input
                id="ev-reg-name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g., Meenakshi A."
                className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="ev-reg-grade" className="mb-1 block text-xs font-semibold">
                Student Grade Band
              </label>
              <select
                id="ev-reg-grade"
                value={regGrade}
                onChange={(e) => setRegGrade(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm"
              >
                <option>LKG – UKG</option>
                <option>Classes 1 – 5</option>
                <option>Classes 6 – 8</option>
                <option>Classes 9 – 12</option>
              </select>
            </div>
            <Button type="submit" variant="accent" className="w-full">
              Confirm Event Registration
            </Button>
          </form>
        )}
      </Modal>
    </PageTransition>
  );
}

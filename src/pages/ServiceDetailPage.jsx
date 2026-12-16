import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, Languages, ArrowLeft } from 'lucide-react';
import { SUPPLEMENTARY_SERVICES } from '@/mockData/supplementaryServices';
import { inquiryService } from '@/services/inquiryService';
import { isValidIndianPhone } from '@/utils/validators';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ServiceDetailPage() {
  const { serviceId } = useParams();
  const service = SUPPLEMENTARY_SERVICES.find((s) => s.id === serviceId);

  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  if (!service) return <NotFoundPage />;

  const handleEnquiry = async (e) => {
    e.preventDefault();
    if (!parentName.trim() || !isValidIndianPhone(phone)) {
      setError('Please enter your name and a valid 10-digit Indian mobile number.');
      return;
    }
    setError('');
    const res = await inquiryService.requestCounselling({
      parentName,
      phone,
      serviceTitle: service.title,
      notes,
    });
    setSubmitted(res.data);
  };

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Supplementary Services', path: '/services' },
          { label: service.title },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container className="space-y-12">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Supplementary Services
          </Link>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap gap-2">
                <Badge tone="secondary">{service.category}</Badge>
                <Badge tone="primary">{service.grades}</Badge>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
                {service.title}
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                {service.summary}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 text-secondary" /> IST Schedule
                  </p>
                  <p className="mt-1 text-sm font-bold text-foreground">{service.scheduleIST}</p>
                </div>
                <div className="rounded-2xl border border-border bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-muted-foreground">
                    <Languages className="h-3.5 w-3.5 text-secondary" /> Instruction & Fee
                  </p>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {service.teachingLanguage} • {service.feeNoteINR}
                  </p>
                </div>
              </div>

              <Card className="space-y-3">
                <h2 className="font-display text-lg font-bold text-foreground">Key Highlights</h2>
                <ul className="space-y-2.5">
                  {service.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Service Enquiry Form */}
            <Card className="lg:col-span-5">
              {submitted ? (
                <div className="space-y-4 py-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Enquiry Logged — {submitted.ticketId}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Our academic advisor will reach out regarding <strong>{service.title}</strong>.
                  </p>
                  <Button variant="outline" onClick={() => setSubmitted(null)}>
                    Send Another Enquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleEnquiry} className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Enquire About {service.title}
                  </h2>
                  <div>
                    <label htmlFor="sd-name" className="mb-1 block text-xs font-semibold">
                      Parent / Guardian Name *
                    </label>
                    <input
                      id="sd-name"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="sd-phone" className="mb-1 block text-xs font-semibold">
                      Indian Mobile Number (+91) *
                    </label>
                    <input
                      id="sd-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9840012345"
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="sd-notes" className="mb-1 block text-xs font-semibold">
                      Student Grade & Question (Optional)
                    </label>
                    <textarea
                      id="sd-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm"
                    />
                  </div>
                  {error && <p className="text-xs font-medium text-destructive">{error}</p>}
                  <Button type="submit" variant="accent" className="w-full">
                    Submit Service Enquiry
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}

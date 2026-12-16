import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, CheckCircle2 } from 'lucide-react';
import { brandConfig } from '@/config/brand.config';
import { inquiryService } from '@/services/inquiryService';
import { isValidEmail, isValidIndianPhone } from '@/utils/validators';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/FormControls';

export function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'Admissions & Fees (INR)',
    message: '',
  });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !isValidEmail(form.email) || !isValidIndianPhone(form.phone)) {
      setError('Please provide your name, a valid email, and a 10-digit Indian mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await inquiryService.requestCounselling(form);
    setSubmitting(false);
    setSent(res.data);
  };

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'About Us', path: '/about' },
          { label: 'Contact Us' },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Contact Us
              </p>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
                Connect With Our Chennai Admissions & Support Desk
              </h1>
              <p className="text-base text-muted-foreground">
                Our team is available in Tamil and English throughout Indian Standard Time business
                hours.
              </p>

              <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 text-sm">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <span>{brandConfig.contact.headquarters}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-accent" />
                  <span>{brandConfig.contact.helpline} • WhatsApp: {brandConfig.contact.whatsapp}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-accent" />
                  <span>{brandConfig.contact.email}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-accent" />
                  <span>{brandConfig.contact.supportHours}</span>
                </p>
              </div>
            </div>

            <Card className="lg:col-span-7">
              {sent ? (
                <div className="space-y-4 py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    Message Received — {sent.ticketId}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Thank you, <strong>{sent.name}</strong>. Our Chennai desk will respond{' '}
                    {sent.callbackWindow}.
                  </p>
                  <Button variant="outline" onClick={() => setSent(null)}>
                    Send Another Inquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Send Us a Message
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="contact-name"
                      label="Your Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                    <Input
                      id="contact-phone"
                      label="Mobile Number (+91)"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                    <Input
                      id="contact-email"
                      type="email"
                      label="Email Address"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                    <Select
                      id="contact-topic"
                      label="Topic"
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    >
                      <option>Admissions & Fees (INR)</option>
                      <option>Transfer Certificate & EMIS</option>
                      <option>Samacheer Kalvi Curriculum</option>
                      <option>Technical Support</option>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-msg" className="block text-sm font-medium text-foreground">
                      Message
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="How can our academic team assist your family?"
                      className="w-full rounded-xl border border-border-strong bg-surface p-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  {error && <p className="text-sm font-medium text-destructive">{error}</p>}
                  <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send Message'}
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

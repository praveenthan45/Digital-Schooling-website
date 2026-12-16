import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Calendar, Clock } from 'lucide-react';
import { bookDemoSchema } from '@/utils/admissionSchemas';
import { inquiryService } from '@/services/inquiryService';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const inputClass =
  'min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none';

export function BookDemoPage() {
  const [booked, setBooked] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookDemoSchema),
    defaultValues: {
      parentName: '',
      phone: '',
      email: '',
      district: 'Chennai',
      grade: 'Classes 1–5',
      slot: '11:00 AM – 11:30 AM IST',
      preferredLanguage: 'Tamil',
    },
  });

  const onSubmit = async (data) => {
    const res = await inquiryService.requestCounselling(data);
    setBooked(res.data);
    reset();
  };

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Admissions', path: '/admissions' },
          { label: 'Book a Demo' },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Live Walkthrough • IST
              </p>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
                Book a Free Live Classroom Demo
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground">
                Experience how our Tamil-fluent educators teach Samacheer Kalvi concepts live, test
                our classroom on your home internet, and get your INR fee questions answered.
              </p>
              <div className="space-y-3 pt-2 text-sm text-foreground">
                <p className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-secondary" />
                  30-minute personalized family walkthrough (Simulated Demo)
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-secondary" />
                  Available Mon–Sat in convenient IST slots
                </p>
              </div>
            </div>

            <Card className="lg:col-span-7">
              {booked ? (
                <div className="space-y-4 py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    Demo Confirmed (Simulated) — {booked.ticketId}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Reserved <strong>{booked.slot}</strong> for <strong>{booked.parentName}</strong>{' '}
                    ({booked.preferredLanguage} session).
                  </p>
                  <Button variant="outline" onClick={() => setBooked(null)}>
                    Book Another Slot
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bd-name" className="mb-1 block text-xs font-semibold">Parent / Guardian Name *</label>
                      <input id="bd-name" {...register('parentName')} placeholder="e.g., Meenakshi S." className={inputClass} />
                      {errors.parentName && <p className="mt-1 text-xs font-medium text-destructive">{errors.parentName.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="bd-phone" className="mb-1 block text-xs font-semibold">Indian Mobile Number (+91) *</label>
                      <input id="bd-phone" {...register('phone')} placeholder="9840012345" className={inputClass} />
                      {errors.phone && <p className="mt-1 text-xs font-medium text-destructive">{errors.phone.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="bd-email" className="mb-1 block text-xs font-semibold">Email Address *</label>
                      <input id="bd-email" type="email" {...register('email')} placeholder="demo@example.com" className={inputClass} />
                      {errors.email && <p className="mt-1 text-xs font-medium text-destructive">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="bd-dist" className="mb-1 block text-xs font-semibold">District / City *</label>
                      <select id="bd-dist" {...register('district')} className={inputClass}>
                        <option>Chennai</option>
                        <option>Coimbatore</option>
                        <option>Madurai</option>
                        <option>Tiruchirappalli</option>
                        <option>Salem</option>
                        <option>Tirunelveli</option>
                        <option>Puducherry</option>
                        <option>Bengaluru</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bd-grade" className="mb-1 block text-xs font-semibold">Grade Band *</label>
                      <select id="bd-grade" {...register('grade')} className={inputClass}>
                        <option>Kindergarten (LKG / UKG)</option>
                        <option>Classes 1–5</option>
                        <option>Classes 6–8</option>
                        <option>Classes 9–10 (SSLC)</option>
                        <option>Classes 11–12 (HSC)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bd-slot" className="mb-1 block text-xs font-semibold">Preferred IST Slot *</label>
                      <select id="bd-slot" {...register('slot')} className={inputClass}>
                        <option>11:00 AM – 11:30 AM IST</option>
                        <option>04:00 PM – 04:30 PM IST</option>
                        <option>06:30 PM – 07:00 PM IST</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="bd-lang" className="mb-1 block text-xs font-semibold">Session Language *</label>
                      <select id="bd-lang" {...register('preferredLanguage')} className={inputClass}>
                        <option value="Tamil">Tamil (தமிழ்)</option>
                        <option value="English">English</option>
                      </select>
                    </div>
                  </div>
                  <Button type="submit" variant="accent" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Confirming Demo...' : 'Confirm Free Demo Slot'}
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

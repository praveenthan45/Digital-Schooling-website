import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import {
  callbackSchema,
  counsellingSchema,
  enquirySchema,
} from '@/utils/admissionSchemas';
import { admissionsService } from '@/services/admissionsService';
import { inquiryService } from '@/services/inquiryService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

const inputClass =
  'min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none';

function Err({ msg }) {
  if (!msg) return null;
  return <p role="alert" className="mt-1 text-xs font-medium text-destructive">{msg}</p>;
}

export function AdmissionsSupportForms() {
  const [activeTab, setActiveTab] = useState('enquiry');
  const [receipt, setReceipt] = useState(null);

  const enquiryForm = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      parentName: '',
      email: '',
      phone: '',
      state: 'Tamil Nadu',
      grade: 'Class 6',
      message: '',
    },
  });

  const callbackForm = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      parentName: '',
      phone: '',
      preferredWindow: 'Morning (09:30 AM – 12:30 PM IST)',
      language: 'Tamil',
    },
  });

  const counsellingForm = useForm({
    resolver: zodResolver(counsellingSchema),
    defaultValues: {
      parentName: '',
      phone: '',
      email: '',
      counsellingTopic: 'Grade & Samacheer Kalvi Placement',
      preferredDate: '',
      preferredTimeIST: '11:00 AM – 11:30 AM IST',
      language: 'Tamil',
    },
  });

  const submitEnquiry = async (data) => {
    const res = await admissionsService.submitEnquiry(data);
    setReceipt({ title: 'Admission Enquiry Logged (Demo)', id: res.data.ticketId, detail: `We recorded your enquiry for ${data.grade} (${data.state}).` });
    enquiryForm.reset();
  };

  const submitCallback = async (data) => {
    const res = await inquiryService.requestCounselling(data);
    setReceipt({ title: 'Callback Request Logged (Demo)', id: res.data.ticketId, detail: `Preferred window: ${data.preferredWindow} in ${data.language}.` });
    callbackForm.reset();
  };

  const submitCounselling = async (data) => {
    const res = await admissionsService.scheduleCounselling(data);
    setReceipt({ title: 'Counselling Slot Reserved (Demo)', id: res.data.ticketId, detail: `${data.preferredDate} at ${data.preferredTimeIST} (${data.language}).` });
    counsellingForm.reset();
  };

  return (
    <Card className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Admissions Support Desk
          </p>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Enquiry, Callback & Counselling Scheduler
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-background p-1">
          {[
            { id: 'enquiry', label: 'Admission Enquiry' },
            { id: 'callback', label: 'Request a Callback' },
            { id: 'counselling', label: 'Schedule Counselling' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setReceipt(null);
              }}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
                activeTab === t.id
                  ? 'bg-primary text-on-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {receipt ? (
        <div className="space-y-3 rounded-2xl border border-success/25 bg-success-soft p-6 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
          <h3 className="font-display text-lg font-bold text-foreground">
            {receipt.title} — {receipt.id}
          </h3>
          <p className="text-sm text-muted-foreground">{receipt.detail}</p>
          <Button variant="outline" size="sm" onClick={() => setReceipt(null)}>
            Submit Another Request
          </Button>
        </div>
      ) : (
        <>
          {activeTab === 'enquiry' && (
            <form onSubmit={enquiryForm.handleSubmit(submitEnquiry)} className="grid gap-4 sm:grid-cols-2" noValidate>
              <div>
                <label htmlFor="enq-name" className="mb-1 block text-xs font-semibold">Parent Name *</label>
                <input id="enq-name" {...enquiryForm.register('parentName')} className={inputClass} />
                <Err msg={enquiryForm.formState.errors.parentName?.message} />
              </div>
              <div>
                <label htmlFor="enq-phone" className="mb-1 block text-xs font-semibold">Indian Mobile (+91) *</label>
                <input id="enq-phone" {...enquiryForm.register('phone')} placeholder="9840012345" className={inputClass} />
                <Err msg={enquiryForm.formState.errors.phone?.message} />
              </div>
              <div>
                <label htmlFor="enq-email" className="mb-1 block text-xs font-semibold">Email *</label>
                <input id="enq-email" type="email" {...enquiryForm.register('email')} className={inputClass} />
                <Err msg={enquiryForm.formState.errors.email?.message} />
              </div>
              <div>
                <label htmlFor="enq-grade" className="mb-1 block text-xs font-semibold">Target Grade *</label>
                <select id="enq-grade" {...enquiryForm.register('grade')} className={inputClass}>
                  <option>LKG / UKG</option>
                  <option>Classes 1–5</option>
                  <option>Classes 6–8</option>
                  <option>Classes 9–10 (SSLC)</option>
                  <option>Classes 11–12 (HSC)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="enq-msg" className="mb-1 block text-xs font-semibold">Your Question *</label>
                <textarea id="enq-msg" rows={3} {...enquiryForm.register('message')} className="w-full rounded-xl border border-border-strong bg-background p-3 text-sm" />
                <Err msg={enquiryForm.formState.errors.message?.message} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="primary">Submit Admission Enquiry</Button>
              </div>
            </form>
          )}

          {activeTab === 'callback' && (
            <form onSubmit={callbackForm.handleSubmit(submitCallback)} className="grid gap-4 sm:grid-cols-2" noValidate>
              <div>
                <label htmlFor="cb-name" className="mb-1 block text-xs font-semibold">Parent Name *</label>
                <input id="cb-name" {...callbackForm.register('parentName')} className={inputClass} />
                <Err msg={callbackForm.formState.errors.parentName?.message} />
              </div>
              <div>
                <label htmlFor="cb-phone" className="mb-1 block text-xs font-semibold">Indian Mobile (+91) *</label>
                <input id="cb-phone" {...callbackForm.register('phone')} placeholder="9840012345" className={inputClass} />
                <Err msg={callbackForm.formState.errors.phone?.message} />
              </div>
              <div>
                <label htmlFor="cb-win" className="mb-1 block text-xs font-semibold">Preferred IST Window *</label>
                <select id="cb-win" {...callbackForm.register('preferredWindow')} className={inputClass}>
                  <option>Morning (09:30 AM – 12:30 PM IST)</option>
                  <option>Afternoon (02:00 PM – 04:30 PM IST)</option>
                  <option>Evening (05:30 PM – 07:30 PM IST)</option>
                </select>
              </div>
              <div>
                <label htmlFor="cb-lang" className="mb-1 block text-xs font-semibold">Preferred Language *</label>
                <select id="cb-lang" {...callbackForm.register('language')} className={inputClass}>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="English">English</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="accent">Request IST Callback</Button>
              </div>
            </form>
          )}

          {activeTab === 'counselling' && (
            <form onSubmit={counsellingForm.handleSubmit(submitCounselling)} className="grid gap-4 sm:grid-cols-2" noValidate>
              <div>
                <label htmlFor="cs-name" className="mb-1 block text-xs font-semibold">Parent Name *</label>
                <input id="cs-name" {...counsellingForm.register('parentName')} className={inputClass} />
                <Err msg={counsellingForm.formState.errors.parentName?.message} />
              </div>
              <div>
                <label htmlFor="cs-phone" className="mb-1 block text-xs font-semibold">Indian Mobile (+91) *</label>
                <input id="cs-phone" {...counsellingForm.register('phone')} placeholder="9840012345" className={inputClass} />
                <Err msg={counsellingForm.formState.errors.phone?.message} />
              </div>
              <div>
                <label htmlFor="cs-email" className="mb-1 block text-xs font-semibold">Email *</label>
                <input id="cs-email" type="email" {...counsellingForm.register('email')} className={inputClass} />
                <Err msg={counsellingForm.formState.errors.email?.message} />
              </div>
              <div>
                <label htmlFor="cs-topic" className="mb-1 block text-xs font-semibold">Counselling Topic *</label>
                <select id="cs-topic" {...counsellingForm.register('counsellingTopic')} className={inputClass}>
                  <option>Grade & Samacheer Kalvi Placement</option>
                  <option>Transfer Certificate (TC) & EMIS</option>
                  <option>HSC Stream Selection (Class 11–12)</option>
                  <option>Inclusive Learning Support (SEN)</option>
                </select>
              </div>
              <div>
                <label htmlFor="cs-date" className="mb-1 block text-xs font-semibold">Preferred Date *</label>
                <input id="cs-date" type="date" {...counsellingForm.register('preferredDate')} className={inputClass} />
                <Err msg={counsellingForm.formState.errors.preferredDate?.message} />
              </div>
              <div>
                <label htmlFor="cs-time" className="mb-1 block text-xs font-semibold">IST Time Slot *</label>
                <select id="cs-time" {...counsellingForm.register('preferredTimeIST')} className={inputClass}>
                  <option>11:00 AM – 11:30 AM IST</option>
                  <option>04:00 PM – 04:30 PM IST</option>
                  <option>06:30 PM – 07:00 PM IST</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="primary">Schedule Counselling Session</Button>
              </div>
            </form>
          )}
        </>
      )}
    </Card>
  );
}

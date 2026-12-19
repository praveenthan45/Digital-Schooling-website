import { useState } from 'react';
import { FileText, Calendar, Calculator, ArrowRight } from 'lucide-react';
import {
  ADMISSION_STEPS,
  INDIAN_DOCUMENT_CHECKLIST,
  ACADEMIC_CALENDAR_IST,
} from '@/mockData/admissions';
import { useLiveFeeSchedule } from '@/services/feeScheduleStore';
import { admissionsService } from '@/services/admissionsService';
import { useMockQuery } from '@/hooks/useMockQuery';
import { formatINR } from '@/utils/formatters';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/FormControls';
import { PageHeroMedia } from '@/components/ui/PageHeroMedia';
import heroAdmissionsJpg from '@/assets/images/hero-admissions-online.jpg';
import heroAdmissionsWebp from '@/assets/images/hero-admissions-online.webp';
import { ApplicationTrackingPanel } from '@/components/admissions/ApplicationTrackingPanel';
import { AdmissionsSupportForms } from '@/components/admissions/AdmissionsSupportForms';

export function AdmissionsPage() {
  const { fees: liveFees, updatedAt: feesUpdatedAt } = useLiveFeeSchedule();
  const [bandId, setBandId] = useState('primary');
  const [paymentPlan, setPaymentPlan] = useState('annual');
  const [hasSiblingDiscount, setHasSiblingDiscount] = useState(false);
  const [trackedRefId, setTrackedRefId] = useState('');
  const [checkedDocs, setCheckedDocs] = useState({});

  const { data: estimate } = useMockQuery(
    () => admissionsService.estimateFee({ bandId, paymentPlan, hasSiblingDiscount }),
    [bandId, paymentPlan, hasSiblingDiscount, feesUpdatedAt]
  );

  const handleTrackFromWizard = (newId) => {
    setTrackedRefId(newId);
    const el = document.getElementById('application-tracking');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PageTransition>
      <Breadcrumbs items={[{ label: 'Admissions' }, { label: 'Apply, Fees & Tracking' }]} />

      <div className="py-12 sm:py-16">
        <Container className="space-y-16">
          {/* Header */}
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Admissions 2026–27
              </p>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl lg:text-5xl">
                School Programs &amp; INR Fee Structure
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Explore our South India school admissions roadmap, calculate INR tuition and
                scholarships, and review required documents. Ready to apply to a school? Create or
                sign in to a Parent/Guardian account first.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button variant="accent" to="/schools" className="rounded-full px-6">
                  Browse Schools &amp; Apply
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" to="/enroll" className="rounded-full px-6">
                  Create Parent Account
                </Button>
              </div>
            </div>
            <PageHeroMedia
              webpSrc={heroAdmissionsWebp}
              fallbackSrc={heroAdmissionsJpg}
              alt="South Indian female teacher conducting a live online class with a digital whiteboard"
            />
          </div>

          {/* 4-Step Overview */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ADMISSION_STEPS.map((s) => (
              <Card key={s.step} className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge tone="primary">Step 0{s.step}</Badge>
                  <span className="text-xs font-semibold text-muted-foreground">{s.timeline}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">{s.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </Card>
            ))}
          </div>

          {/* Application Tracking Timeline */}
          <section id="application-tracking">
            <ApplicationTrackingPanel initialRefId={trackedRefId} />
          </section>

          {/* INR Fee Structure & Interactive Estimator */}
          <section id="fee-estimator" className="grid gap-8 lg:grid-cols-12">
            <Card className="space-y-5 border-primary/20 lg:col-span-5">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-secondary" />
                <h2 className="font-display text-xl font-bold text-foreground">
                  INR Fee & Scholarship Estimator
                </h2>
              </div>

              <Select
                id="est-band"
                label="Grade Band"
                value={bandId}
                onChange={(e) => setBandId(e.target.value)}
              >
                {liveFees.map((f) => (
                  <option key={f.bandId} value={f.bandId}>
                    {f.label}
                  </option>
                ))}
              </Select>

              <Select
                id="est-plan"
                label="Payment Schedule"
                value={paymentPlan}
                onChange={(e) => setPaymentPlan(e.target.value)}
              >
                <option value="annual">Annual Lump-Sum</option>
                <option value="term">Term-Wise (3 Installments: Jun, Oct, Jan)</option>
              </Select>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={hasSiblingDiscount}
                  onChange={(e) => setHasSiblingDiscount(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                Apply 10% Sibling Concession
              </label>

              {estimate && (
                <div className="space-y-2.5 rounded-2xl border border-border bg-background p-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Annual Tuition</span>
                    <span className="font-semibold text-foreground">
                      {formatINR(estimate.tuitionINR)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Books & Activity Kit</span>
                    <span className="font-semibold text-foreground">
                      {formatINR(estimate.kitINR)}
                    </span>
                  </div>
                  {estimate.siblingDiscountINR > 0 && (
                    <div className="flex justify-between text-sm text-success">
                      <span>Sibling Discount (10%)</span>
                      <span className="font-semibold">-{formatINR(estimate.siblingDiscountINR)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-border pt-3">
                    <span className="font-display font-bold text-foreground">Estimated Total</span>
                    <span className="font-display text-xl font-extrabold text-primary">
                      {formatINR(estimate.totalAnnualINR)}
                    </span>
                  </div>
                </div>
              )}
            </Card>

            {/* Full LKG–12 Fee Structure Table */}
            <Card className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-xl font-bold text-foreground">
                2026–27 Annual Fee Structure (INR)
              </h2>
              <p className="text-xs text-muted-foreground">
                Transparent demonstration fee schedule in Indian Rupees. No live payment is
                collected on this frontend preview.
              </p>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-bold">Stage</th>
                      <th className="px-4 py-3 font-bold">Annual Tuition</th>
                      <th className="px-4 py-3 font-bold">Per Term (×3)</th>
                      <th className="px-4 py-3 font-bold">Books & Kit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {liveFees.map((row) => (
                      <tr key={row.bandId}>
                        <td className="px-4 py-3 font-semibold text-foreground">{row.label}</td>
                        <td className="px-4 py-3 font-bold text-primary">{formatINR(row.annualFee)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{formatINR(row.termFee)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{formatINR(row.kitFee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* Interactive Admission Enquiry, Callback & Counselling */}
          <section>
            <AdmissionsSupportForms />
          </section>

          {/* Interactive Admission Checklist & Academic Calendar */}
          <div id="documents" className="grid gap-8 lg:grid-cols-2">
            <Card className="space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-secondary" />
                <h2 className="font-display text-xl font-bold text-foreground">
                  Interactive Admission Checklist (TC & EMIS)
                </h2>
              </div>
              <div className="space-y-3">
                {INDIAN_DOCUMENT_CHECKLIST.map((doc) => {
                  const checked = Boolean(checkedDocs[doc.name]);
                  return (
                    <label
                      key={doc.name}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3.5 hover:bg-muted/40"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedDocs((prev) => ({ ...prev, [doc.name]: !prev[doc.name] }))
                        }
                        className="mt-1 h-4 w-4 accent-primary"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">{doc.name}</span>
                          <Badge tone="neutral">{doc.requiredFor}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{doc.notes}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-secondary" />
                <h2 className="font-display text-xl font-bold text-foreground">
                  Academic Calendar 2026–27 (June – March)
                </h2>
              </div>
              <div className="space-y-3">
                {ACADEMIC_CALENDAR_IST.map((item) => (
                  <div
                    key={item.month}
                    className="flex flex-col gap-1 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="font-display text-sm font-bold text-primary">{item.month}</span>
                    <span className="text-sm text-foreground">{item.milestone}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </Container>
      </div>
    </PageTransition>
  );
}

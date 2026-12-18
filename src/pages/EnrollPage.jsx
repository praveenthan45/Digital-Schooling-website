import { ArrowRight, CheckCircle2, School } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { REGIONAL_PROGRAMS_DATA } from '@/mockData/regionalDiscovery';
import { useDemoAuth } from '@/context/DemoAuthContext';
import { PageTransition } from '@/components/ui/PageTransition';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ParentAccountStep } from '@/components/admissions/ParentAccountStep';
import { MultiStepApplicationWizard } from '@/components/admissions/MultiStepApplicationWizard';

export function EnrollPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { parentAccount, enrollParent, logoutParent } = useDemoAuth();
  const schoolId = searchParams.get('schoolId') || '';
  const selectedSchool = REGIONAL_PROGRAMS_DATA.find((s) => s.id === schoolId);
  const selectedProgram = selectedSchool?.title || searchParams.get('program');

  return (
    <PageTransition>
      <Breadcrumbs items={[{ label: 'Admissions', path: '/admissions' }, { label: 'Enroll Now' }]} />
      <div className="bg-[#EAF6FF] py-8 sm:py-12">
        <Container className="max-w-4xl space-y-4">
          {selectedProgram && (
            <div className="mx-auto max-w-xl rounded-2xl border border-sky-200 bg-white px-5 py-3 text-center text-xs font-medium text-[#0F172A] shadow-xs">
              Applying for <strong className="text-[#194391]">{selectedProgram}</strong>
              {selectedSchool && (
                <span>
                  {' '}
                  ({selectedSchool.area}, {selectedSchool.district})
                </span>
              )}
              {!parentAccount && ' — please create or sign in to a Parent/Legal Guardian account first to continue.'}
            </div>
          )}

          {!parentAccount ? (
            <ParentAccountStep onComplete={enrollParent} />
          ) : !schoolId ? (
            <div className="rounded-3xl bg-[#EAF6FF] px-4 py-6 sm:px-8">
              <Card className="mx-auto max-w-xl space-y-6 p-7 text-center sm:p-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  {parentAccount.parentId && (
                    <span className="inline-block rounded-full border border-secondary/30 bg-primary-soft px-3.5 py-1 font-mono text-xs font-bold text-primary">
                      Enrolled Parent ID: {parentAccount.parentId}
                    </span>
                  )}
                  <h2 className="font-display text-2xl font-extrabold text-[#0F172A]">
                    Parent Account Signed In
                  </h2>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    Welcome,{' '}
                    <strong className="text-[#0F172A]">
                      {parentAccount.firstName} {parentAccount.lastName}
                    </strong>{' '}
                    ({parentAccount.email}). Now browse available schools by area, grade, subjects,
                    and fee structure in Find School to submit your child&apos;s application.
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
                  <Button variant="accent" size="lg" to="/schools" className="rounded-full px-7">
                    <School className="h-4 w-4" />
                    Find School &amp; Apply
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={logoutParent}
                    className="rounded-full px-5"
                  >
                    Switch Account
                  </Button>
                </div>
              </Card>
            </div>
          ) : (
            <MultiStepApplicationWizard
              initialSchoolId={schoolId}
              onTrackCreated={() => navigate('/admissions#application-tracking')}
            />
          )}
        </Container>
      </div>
    </PageTransition>
  );
}

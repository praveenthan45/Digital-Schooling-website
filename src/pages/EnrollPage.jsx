import { useNavigate, useSearchParams } from 'react-router-dom';
import { REGIONAL_PROGRAMS_DATA } from '@/mockData/regionalDiscovery';
import { PageTransition } from '@/components/ui/PageTransition';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { MultiStepApplicationWizard } from '@/components/admissions/MultiStepApplicationWizard';

export function EnrollPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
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
                  ({selectedSchool.area}, {selectedSchool.district} – {selectedSchool.samplePin})
                </span>
              )}{' '}
              — please create or sign in to a Parent/Legal Guardian account first to continue.
            </div>
          )}
          <MultiStepApplicationWizard
            initialSchoolId={schoolId}
            onTrackCreated={() => navigate('/admissions#application-tracking')}
          />
        </Container>
      </div>
    </PageTransition>
  );
}

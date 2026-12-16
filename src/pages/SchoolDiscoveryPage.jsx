import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  RotateCcw,
  ArrowRight,
  Info,
  Clock,
  BookOpen,
  Languages,
} from 'lucide-react';
import { SOUTH_INDIA_STATES_META } from '@/mockData/regionalDiscovery';
import { regionalDiscoveryService } from '@/services/regionalDiscoveryService';
import { useMockQuery } from '@/hooks/useMockQuery';
import { formatINR } from '@/utils/formatters';
import { isValidPinCode } from '@/utils/validators';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { SouthIndiaInteractiveMap } from '@/components/discovery/SouthIndiaInteractiveMap';

const GRADES = ['All Grades', 'LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
const CURRICULA = ['All Curricula', 'TN State Board (Samacheer Kalvi)', 'CBSE (Planned)'];
const LANGUAGES = ['All Languages', 'Tamil', 'Bilingual (Tamil + English)'];
const YEARS = ['All Years', '2026–27', '2027–28 (Planned)'];
const PROGRAM_TYPES = [
  'All Types',
  'Full-Time Online (Demo)',
  'Board Exam Prep (Demo)',
  'Planned Expansion',
];

export function SchoolDiscoveryPage() {
  const [searchParams] = useSearchParams();

  const [stateFilter, setStateFilter] = useState('Tamil Nadu');
  const [district, setDistrict] = useState(searchParams.get('district') || 'All Districts');
  const [pinCode, setPinCode] = useState(searchParams.get('q') || '');
  const [grade, setGrade] = useState('All Grades');
  const [curriculum, setCurriculum] = useState('All Curricula');
  const [teachingLanguage, setTeachingLanguage] = useState('All Languages');
  const [academicYear, setAcademicYear] = useState('All Years');
  const [programType, setProgramType] = useState('All Types');
  const [selectedProgram, setSelectedProgram] = useState(null);

  const pinError = useMemo(() => {
    const trimmed = pinCode.trim();
    if (!trimmed) return '';
    if (!/^\d{1,6}$/.test(trimmed)) return 'PIN code must contain digits only.';
    if (trimmed.length === 6 && !isValidPinCode(trimmed)) {
      return 'Enter a valid 6-digit Indian PIN code (cannot start with 0).';
    }
    return '';
  }, [pinCode]);

  const availableDistricts = useMemo(() => {
    if (stateFilter === 'All States') {
      return ['All Districts', ...SOUTH_INDIA_STATES_META.flatMap((s) => s.districts)];
    }
    const found = SOUTH_INDIA_STATES_META.find((s) => s.id === stateFilter);
    return ['All Districts', ...(found?.districts || [])];
  }, [stateFilter]);

  const handleStateChange = (nextState) => {
    setStateFilter(nextState);
    setDistrict('All Districts');
  };

  const resetFilters = () => {
    setStateFilter('All States');
    setDistrict('All Districts');
    setPinCode('');
    setGrade('All Grades');
    setCurriculum('All Curricula');
    setTeachingLanguage('All Languages');
    setAcademicYear('All Years');
    setProgramType('All Types');
  };

  const { data: programs, loading } = useMockQuery(
    () =>
      regionalDiscoveryService.searchPrograms({
        state: stateFilter,
        district,
        pinCode: pinError ? '' : pinCode,
        grade,
        curriculum,
        teachingLanguage,
        academicYear,
        programType,
      }),
    [
      stateFilter,
      district,
      pinCode,
      pinError,
      grade,
      curriculum,
      teachingLanguage,
      academicYear,
      programType,
    ]
  );

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Admissions', path: '/admissions' },
          { label: 'South India Program Finder' },
        ]}
      />

      <div className="py-12 sm:py-16">
        <Container className="space-y-10">
          {/* Header */}
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-secondary">
              South India Geographical Discovery
            </p>
            <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl lg:text-5xl">
              Find Digital Programs Across South India
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore programs by Indian state, district, and 6-digit PIN code.{' '}
              <strong className="text-foreground">Tamil Nadu</strong> is our initial academic focus
              for demonstration programs; neighboring states are shown as planned regional
              expansion.
            </p>
            <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 text-xs text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
              <span>
                Transparency Note: Available programs in Tamil Nadu are structured demonstration
                offerings. Planned expansion entries indicate future roadmap regions and do not
                represent existing physical campuses or official partnerships.
              </span>
            </div>
          </div>

          {/* Map + 8-Filter Connected System */}
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SouthIndiaInteractiveMap
                selectedState={stateFilter}
                onSelectState={handleStateChange}
              />
            </div>

            <div className="space-y-6 lg:col-span-7">
              <Card className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    Filter Regional Programs
                  </h2>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Filters
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* 1. State */}
                  <div>
                    <label htmlFor="rd-state" className="mb-1 block text-xs font-semibold text-foreground">
                      State / UT
                    </label>
                    <select
                      id="rd-state"
                      value={stateFilter}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      <option value="All States">All States</option>
                      {SOUTH_INDIA_STATES_META.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. District */}
                  <div>
                    <label htmlFor="rd-district" className="mb-1 block text-xs font-semibold text-foreground">
                      District / City
                    </label>
                    <select
                      id="rd-district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      {availableDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 3. PIN code */}
                  <div>
                    <label htmlFor="rd-pin" className="mb-1 block text-xs font-semibold text-foreground">
                      6-Digit PIN Code (e.g., 600017)
                    </label>
                    <input
                      id="rd-pin"
                      type="text"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="Enter 3–6 digits (e.g. 600)"
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    />
                    {pinError && <p className="mt-1 text-xs font-medium text-destructive">{pinError}</p>}
                  </div>

                  {/* 4. Academic Grade */}
                  <div>
                    <label htmlFor="rd-grade" className="mb-1 block text-xs font-semibold text-foreground">
                      Academic Grade
                    </label>
                    <select
                      id="rd-grade"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 5. Curriculum */}
                  <div>
                    <label htmlFor="rd-curriculum" className="mb-1 block text-xs font-semibold text-foreground">
                      Curriculum
                    </label>
                    <select
                      id="rd-curriculum"
                      value={curriculum}
                      onChange={(e) => setCurriculum(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      {CURRICULA.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 6. Teaching Language */}
                  <div>
                    <label htmlFor="rd-lang" className="mb-1 block text-xs font-semibold text-foreground">
                      Teaching Language
                    </label>
                    <select
                      id="rd-lang"
                      value={teachingLanguage}
                      onChange={(e) => setTeachingLanguage(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 7. Academic Year */}
                  <div>
                    <label htmlFor="rd-year" className="mb-1 block text-xs font-semibold text-foreground">
                      Academic Year
                    </label>
                    <select
                      id="rd-year"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 8. Program Type */}
                  <div>
                    <label htmlFor="rd-type" className="mb-1 block text-xs font-semibold text-foreground">
                      Program Type
                    </label>
                    <select
                      id="rd-type"
                      value={programType}
                      onChange={(e) => setProgramType(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-border-strong bg-background px-3 text-sm text-foreground"
                    >
                      {PROGRAM_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </Card>

              {/* Results Count */}
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {loading
                    ? 'Searching regional programs...'
                    : `Showing ${programs?.length || 0} matching program(s)`}
                </span>
              </div>

              {/* Loading / Results / Empty States */}
              {loading ? (
                <div className="space-y-4">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : programs?.length ? (
                <div className="space-y-4">
                  {programs.map((prog) => (
                    <Card key={prog.id} hover className="space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="primary">
                            <MapPin className="h-3.5 w-3.5" />
                            {prog.district}, {prog.state}
                          </Badge>
                          <Badge tone={prog.isAvailableDemo ? 'success' : 'neutral'}>
                            {prog.availabilityStatus}
                          </Badge>
                        </div>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {prog.academicYear}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-xl font-bold text-foreground">
                          {prog.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {prog.description}
                        </p>
                      </div>

                      <div className="grid gap-3 rounded-xl bg-background p-3.5 text-xs sm:grid-cols-3">
                        <div>
                          <span className="font-bold text-muted-foreground">Grade Eligibility</span>
                          <p className="mt-0.5 font-semibold text-foreground">
                            {prog.gradeRangeLabel}
                          </p>
                        </div>
                        <div>
                          <span className="font-bold text-muted-foreground">Curriculum</span>
                          <p className="mt-0.5 font-semibold text-foreground">{prog.curriculum}</p>
                        </div>
                        <div>
                          <span className="font-bold text-muted-foreground">Teaching Language</span>
                          <p className="mt-0.5 font-semibold text-foreground">
                            {prog.teachingLanguage}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <div className="text-sm">
                          {prog.annualFeeFromINR ? (
                            <span>
                              Demo Tuition from{' '}
                              <strong className="font-display text-primary">
                                {formatINR(prog.annualFeeFromINR)}/yr
                              </strong>
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Roadmap Expansion • Tuition TBD
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedProgram(prog)}
                          >
                            Program Details
                          </Button>
                          {prog.isAvailableDemo ? (
                            <Button
                              variant="accent"
                              size="sm"
                              to={`/enroll?program=${encodeURIComponent(prog.title)}`}
                            >
                              Apply Now
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button variant="primary" size="sm" to="/admissions/book-demo">
                              Register Interest
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="py-12 text-center space-y-3">
                  <p className="font-display text-lg font-bold text-foreground">
                    No matching regional programs found
                  </p>
                  <p className="mx-auto max-w-md text-sm text-muted-foreground">
                    Try clearing your PIN code or switching filters. Tamil Nadu hosts our active
                    demonstration programs for LKG–Class 12.
                  </p>
                  <Button variant="outline" onClick={resetFilters}>
                    <RotateCcw className="h-4 w-4" />
                    Reset All Filters
                  </Button>
                </Card>
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* Program Details Modal */}
      <Modal
        open={Boolean(selectedProgram)}
        onClose={() => setSelectedProgram(null)}
        title={selectedProgram?.title || 'Program Details'}
      >
        {selectedProgram && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="primary">
                {selectedProgram.district}, {selectedProgram.state}
              </Badge>
              <Badge tone={selectedProgram.isAvailableDemo ? 'success' : 'neutral'}>
                {selectedProgram.availabilityStatus}
              </Badge>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {selectedProgram.description}
            </p>
            <div className="space-y-2 rounded-xl bg-background p-4 text-sm">
              <p className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-secondary" />
                <strong>Curriculum:</strong> {selectedProgram.curriculum}
              </p>
              <p className="flex items-center gap-2">
                <Languages className="h-4 w-4 text-secondary" />
                <strong>Teaching Language:</strong> {selectedProgram.teachingLanguage}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-secondary" />
                <strong>IST Schedule:</strong> {selectedProgram.istSchedule}
              </p>
              <p className="text-xs text-muted-foreground pt-1">
                PIN Code Prefixes: {selectedProgram.pinPrefixes.join(', ')}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSelectedProgram(null)}>
                Close
              </Button>
              <Button
                variant="accent"
                to={
                  selectedProgram.isAvailableDemo
                    ? `/enroll?program=${encodeURIComponent(selectedProgram.title)}`
                    : '/admissions/book-demo'
                }
              >
                {selectedProgram.isAvailableDemo ? 'Proceed to Apply' : 'Book Info Session'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}

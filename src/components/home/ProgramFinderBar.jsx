import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SOUTH_INDIA_STATES_DISTRICTS } from '@/mockData/homeSections';
import { getAllCurricula } from '@/config/curricula.config';
import { Button } from '@/components/ui/Button';

const GRADES = [
  'LKG',
  'UKG',
  ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`),
];

export function ProgramFinderBar() {
  const navigate = useNavigate();
  const curricula = getAllCurricula();
  const states = Object.keys(SOUTH_INDIA_STATES_DISTRICTS);

  const [stateName, setStateName] = useState('Tamil Nadu');
  const [district, setDistrict] = useState('Chennai');
  const [grade, setGrade] = useState('Class 6');
  const [curriculum, setCurriculum] = useState('tn_samacheer');
  const [submitted, setSubmitted] = useState(false);

  const districts = SOUTH_INDIA_STATES_DISTRICTS[stateName] || [];

  const handleStateChange = (nextState) => {
    setStateName(nextState);
    const nextDistricts = SOUTH_INDIA_STATES_DISTRICTS[nextState] || [];
    setDistrict(nextDistricts[0] || '');
    setSubmitted(false);
  };

  const handleFind = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const goToDiscovery = () => {
    const params = new URLSearchParams();
    if (district) params.set('district', district);
    navigate(`/schools?${params.toString()}`);
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-md)] sm:p-8">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Program & Campus Finder
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-foreground">
            Find the Right Program for Your Location & Grade
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Serving all districts across South India • IST Timings
        </p>
      </div>

      <form onSubmit={handleFind} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <label htmlFor="pf-state" className="mb-1.5 block text-xs font-semibold text-foreground">
            State / UT
          </label>
          <select
            id="pf-state"
            value={stateName}
            onChange={(e) => handleStateChange(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="pf-district" className="mb-1.5 block text-xs font-semibold text-foreground">
            District / City
          </label>
          <select
            id="pf-district"
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setSubmitted(false);
            }}
            className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="pf-grade" className="mb-1.5 block text-xs font-semibold text-foreground">
            Grade
          </label>
          <select
            id="pf-grade"
            value={grade}
            onChange={(e) => {
              setGrade(e.target.value);
              setSubmitted(false);
            }}
            className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="pf-curr" className="mb-1.5 block text-xs font-semibold text-foreground">
            Curriculum
          </label>
          <select
            id="pf-curr"
            value={curriculum}
            onChange={(e) => {
              setCurriculum(e.target.value);
              setSubmitted(false);
            }}
            className="min-h-[44px] w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
          >
            {curricula.map((c) => (
              <option key={c.id} value={c.id}>
                {c.shortName} {c.status !== 'active' ? '(Roadmap)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end lg:col-span-2">
          <Button type="submit" variant="primary" className="w-full">
            <Search className="h-4 w-4" />
            Check Track
          </Button>
        </div>
      </form>

      {submitted && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-secondary/25 bg-secondary-soft p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            <div className="text-sm">
              <p className="font-semibold text-foreground">
                {curriculum === 'tn_samacheer'
                  ? `Live Tamil-First Track Available in ${district}, ${stateName} for ${grade}`
                  : `Extensible Track Preview — Tamil Nadu Samacheer Kalvi is currently active for ${grade}`}
              </p>
              <p className="text-xs text-muted-foreground">
                IST Live Classes • Samacheer Kalvi Books & Kits • Monthly/Annual INR Plans
              </p>
            </div>
          </div>
          <Button variant="accent" size="sm" onClick={goToDiscovery}>
            View Regional Hubs
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

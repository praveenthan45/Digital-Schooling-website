import { Link } from 'react-router-dom';
import { Mail, Clock } from 'lucide-react';
import { brandConfig } from '@/config/brand.config';
import { FOOTER_COLUMNS } from '@/mockData/navigation';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Container } from '@/components/ui/Container';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-border bg-primary text-slate-200">
      <Container className="py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Regional Contact */}
          <div className="space-y-5 lg:col-span-2">
            <BrandLogo showSubtext={false} inverse />
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              {brandConfig.tagline}. Delivering structured Tamil-first instruction aligned with{' '}
              <strong className="text-white">Tamil Nadu State Board (Samacheer Kalvi)</strong> for
              LKG, UKG, and Classes 1–12 across South India.
            </p>
            <div className="space-y-2 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                {brandConfig.contact.email}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-accent" />
                {brandConfig.contact.supportHours}
              </p>
            </div>
          </div>

          {/* 3 Navigation Columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3.5">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                {col.title}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="text-slate-300 transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center">
          <p>
            © {CURRENT_YEAR} {brandConfig.name}. Academic Year {brandConfig.academicYear}.
            {brandConfig.isTemporaryBrand && ' (Configurable brand placeholder)'}
          </p>
          <p>Primary Teaching Language: Tamil • Interface: English • Tuition in INR • IST Schedules</p>
        </div>
      </Container>
    </footer>
  );
}

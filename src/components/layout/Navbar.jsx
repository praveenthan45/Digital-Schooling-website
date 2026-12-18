import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Search,
  UserCircle2,
  LogOut,
  School,
  LayoutDashboard,
} from 'lucide-react';
import { PRIMARY_NAV } from '@/mockData/navigation';
import { useDemoAuth } from '@/context/DemoAuthContext';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export function Navbar({ onOpenSearch, onOpenLogin }) {
  const { pathname } = useLocation();
  const { parentAccount, logoutParent } = useDemoAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [parentMenuOpen, setParentMenuOpen] = useState(false);
  const navRef = useRef(null);

  const parentInitials = parentAccount
    ? `${parentAccount.firstName?.[0] || ''}${parentAccount.lastName?.[0] || ''}`.toUpperCase() || 'PA'
    : '';

  // Close menus on route change
  useEffect(() => {
    setOpenMenuId(null);
    setParentMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close menus on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setParentMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenuId(null);
        setParentMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const isCategoryActive = (group) => {
    if (pathname === group.basePath) return true;
    return group.columns?.some((col) =>
      col.items.some((item) => pathname === item.path)
    );
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 w-full border-b border-border bg-white/95 shadow-sm backdrop-blur-md"
    >
      {/* Primary Sticky Header with Accessible Mega Menus */}
      <Container className="relative flex h-20 items-center justify-between gap-2 xl:gap-3">
        <Link
          to="/"
          onClick={() => setOpenMenuId(null)}
          className="shrink-0"
        >
          <BrandLogo showSubtext={false} />
        </Link>

        {/* Desktop 6-Category Mega Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 xl:flex">
          {PRIMARY_NAV.map((group) => {
            const isOpen = openMenuId === group.id;
            const active = isCategoryActive(group);

            return (
              <div key={group.id} className="shrink-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`mega-menu-${group.id}`}
                  onClick={() => setOpenMenuId(isOpen ? null : group.id)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition-colors 2xl:px-3 2xl:text-sm',
                    active || isOpen
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-foreground/85 hover:bg-muted hover:text-foreground'
                  )}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={`mega-menu-${group.id}`}
                    role="region"
                    aria-label={`${group.label} submenu`}
                    className="absolute left-1/2 top-full z-50 w-[min(94vw,920px)] -translate-x-1/2 whitespace-normal pt-2 transition-all duration-150"
                  >
                    <div className="grid grid-cols-12 gap-6 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-lg)]">
                      <div className="col-span-4 flex flex-col justify-between rounded-xl bg-background p-5">
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                            {group.label}
                          </p>
                          <p className="font-display text-base font-bold leading-snug text-foreground">
                            {group.introTitle}
                          </p>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {group.introDesc}
                          </p>
                        </div>
                        <Link
                          to={group.basePath}
                          onClick={() => setOpenMenuId(null)}
                          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                        >
                          Explore {group.label} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      <div className="col-span-8 grid grid-cols-2 gap-6">
                        {group.columns.map((col) => (
                          <div key={col.heading} className="space-y-2">
                            <p className="border-b border-border pb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                              {col.heading}
                            </p>
                            <ul className="space-y-1">
                              {col.items.map((item) => {
                                const itemActive = pathname === item.path;
                                return (
                                  <li key={item.path}>
                                    <Link
                                      to={item.path}
                                      onClick={() => setOpenMenuId(null)}
                                      className={cn(
                                        'block rounded-lg px-2.5 py-2 transition-colors',
                                        itemActive
                                          ? 'bg-primary-soft text-primary'
                                          : 'hover:bg-muted'
                                      )}
                                    >
                                      <div className="text-sm font-semibold text-foreground">
                                        {item.label}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {item.desc}
                                      </div>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            to="/schools"
            onClick={() => setOpenMenuId(null)}
            className={cn(
              'inline-flex shrink-0 items-center whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition-colors 2xl:px-3 2xl:text-sm',
              pathname === '/schools' || pathname === '/admissions/find-program'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-foreground/85 hover:bg-muted hover:text-foreground'
            )}
          >
            Find School
          </Link>
        </nav>

        {/* Desktop Actions: Search | School Login | Enroll Now | Apply Now */}
        <div className="hidden shrink-0 items-center gap-2.5 whitespace-nowrap xl:flex 2xl:gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open site search"
            title="Search programs, FAQs..."
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-primary transition-colors hover:bg-muted"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <span aria-hidden="true" className="h-5 w-px bg-border" />
          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[13px] font-semibold text-primary transition-colors hover:bg-muted 2xl:text-sm"
          >
            <UserCircle2 className="h-[18px] w-[18px] shrink-0 text-primary" aria-hidden="true" />
            <span>School Login</span>
          </button>

          {parentAccount ? (
            <div className="relative">
              <button
                type="button"
                aria-label="Open parent account menu"
                aria-expanded={parentMenuOpen}
                onClick={() => {
                  setParentMenuOpen((prev) => !prev);
                  setOpenMenuId(null);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-secondary/60 bg-primary-soft/50 px-3 text-[13px] font-bold text-primary transition-colors hover:bg-primary-soft 2xl:h-10"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                  {parentInitials}
                </span>
                <span className="max-w-[96px] truncate">{parentAccount.firstName}</span>
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform', parentMenuOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              {parentMenuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-68 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-lg)]">
                  <div className="border-b border-border px-2 pb-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-sm font-bold text-foreground">
                        {parentAccount.firstName} {parentAccount.lastName}
                      </p>
                      <span className="rounded-md bg-primary-soft px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
                        {parentAccount.parentId}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {parentAccount.email}
                    </p>
                  </div>

                  <div className="space-y-1 py-2">
                    <Link
                      to="/schools"
                      onClick={() => setParentMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-foreground hover:bg-muted hover:text-secondary"
                    >
                      <School className="h-3.5 w-3.5 text-secondary" />
                      Find School &amp; Apply
                    </Link>
                    <Link
                      to="/enroll"
                      onClick={() => setParentMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-foreground hover:bg-muted hover:text-secondary"
                    >
                      <UserCircle2 className="h-3.5 w-3.5 text-secondary" />
                      My Enrollment Profile
                    </Link>
                    <Link
                      to="/parent"
                      onClick={() => setParentMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-foreground hover:bg-muted hover:text-secondary"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-secondary" />
                      Parent Dashboard
                    </Link>
                  </div>

                  <div className="border-t border-border pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        logoutParent();
                        setParentMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-destructive hover:bg-destructive/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              to="/enroll"
              className="h-9 rounded-lg border-secondary/70 px-4 text-[13px] font-bold text-primary whitespace-nowrap hover:bg-primary-soft 2xl:h-10 2xl:px-5 2xl:text-sm"
            >
              Enroll Now
            </Button>
          )}
          <Button
            variant="accent"
            size="sm"
            to="/admissions/apply"
            className="h-9 rounded-lg px-4 text-[13px] font-bold whitespace-nowrap 2xl:h-10 2xl:px-5 2xl:text-sm"
          >
            Apply Now
            <ArrowRight className="h-3.5 w-3.5 2xl:h-4 2xl:w-4" />
          </Button>
        </div>

        {/* Tablet/Mobile Actions */}
        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open site search"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border text-foreground hover:bg-muted"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border text-foreground"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {/* Responsive Mobile Accordion Navigation */}
      {mobileOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-border bg-surface xl:hidden">
          <Container className="space-y-2 py-4">
            {PRIMARY_NAV.map((group) => {
              const expanded = mobileExpanded === group.id;
              return (
                <div key={group.id} className="rounded-xl border border-border bg-background">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setMobileExpanded(expanded ? null : group.id)}
                    className="flex min-h-[46px] w-full items-center justify-between px-4 py-2.5 text-left text-sm font-bold text-foreground"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')}
                    />
                  </button>
                  {expanded && (
                    <div className="space-y-3 border-t border-border px-4 py-3">
                      {group.columns.map((col) => (
                        <div key={col.heading} className="space-y-1">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            {col.heading}
                          </p>
                          {col.items.map((item) => (
                            <Link
                              key={item.path}
                              to={item.path}
                              onClick={() => setMobileOpen(false)}
                              className="block rounded-lg py-1.5 text-sm font-medium text-foreground hover:text-secondary"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              to="/schools"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[46px] w-full items-center justify-between rounded-xl border border-border bg-background px-4 py-2.5 text-left text-sm font-bold text-foreground hover:text-secondary"
            >
              <span>Find School</span>
              <ArrowRight className="h-4 w-4 text-secondary" />
            </Link>

            {parentAccount && (
              <div className="flex items-center justify-between rounded-xl border border-secondary/30 bg-primary-soft/40 px-4 py-3 text-xs">
                <div>
                  <p className="font-bold text-primary">
                    {parentAccount.firstName} {parentAccount.lastName}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-secondary">
                    Enrolled ID: {parentAccount.parentId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logoutParent();
                    setMobileOpen(false);
                  }}
                  className="font-semibold text-destructive hover:underline"
                >
                  Sign Out
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 pt-3 sm:grid-cols-3">
              <Button
                variant="outline"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLogin();
                }}
              >
                School Login
              </Button>
              {parentAccount ? (
                <Button
                  variant="outline"
                  to="/enroll"
                  onClick={() => setMobileOpen(false)}
                >
                  My Profile ({parentAccount.firstName})
                </Button>
              ) : (
                <Button
                  variant="outline"
                  to="/enroll"
                  onClick={() => setMobileOpen(false)}
                >
                  Enroll Now
                </Button>
              )}
              <Button
                variant="accent"
                to="/admissions/apply"
                onClick={() => setMobileOpen(false)}
              >
                Apply Now
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}

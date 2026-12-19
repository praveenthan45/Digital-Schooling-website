import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  Menu,
  X,
  CheckCircle2,
  UserCheck,
  User,
  LogOut,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PageHead } from '@/components/seo/PageHead';
import { DEMO_USERS, ROLE_NOTIFICATIONS } from '@/mockData/dashboardsData';
import { useDemoAuth } from '@/context/DemoAuthContext';
import { cn } from '@/utils/cn';

export function DashboardShell({ roleKey, roleLabel, navItems = [], children }) {
  const navigate = useNavigate();
  const { loginAs } = useDemoAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(ROLE_NOTIFICATIONS[roleKey] || []);

  const user = DEMO_USERS[roleKey] || DEMO_USERS.student;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSwitchRole = (targetRole) => {
    loginAs(targetRole);
    setProfileOpen(false);
    navigate(`/${targetRole}`);
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground lg:h-screen lg:overflow-hidden">
      <PageHead title={`${roleLabel} | KalviNet Demo Portal`} noIndex />
      {/* Role-Specific Desktop Sidebar (Fixed — does not scroll with dashboard content) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border bg-surface p-5 lg:flex lg:h-full lg:overflow-y-auto">
        <div className="space-y-7">
          <Link to="/" title="Return to KalviNet Academy website" className="block">
            <BrandLogo compact showSubtext={false} />
            <p className="mt-1.5 text-[11px] font-bold uppercase tracking-wider text-secondary">
              {roleLabel}
            </p>
          </Link>

          <nav aria-label={`${roleLabel} Navigation`} className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border pt-4">
          <div className="rounded-xl bg-background p-3 text-xs">
            <p className="font-bold text-foreground">{user.name}</p>
            <p className="text-[11px] text-muted-foreground">{user.subtitle}</p>
          </div>
        </div>
      </aside>

      {/* Main Column (Only this column scrolls on desktop) */}
      <div className="flex min-w-0 flex-1 flex-col lg:h-full lg:overflow-y-auto">
        {/* Responsive Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle dashboard menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border lg:hidden"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="font-display text-sm font-bold text-foreground sm:text-base">
                {roleLabel}
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Demo Mode (Not production security) • IST (UTC+05:30)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                aria-label="Toggle notifications"
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted"
              >
                <Bell className="h-4 w-4 text-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
                )}
              </button>

              <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-lg)]"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                    <span className="font-display text-sm font-bold text-foreground">
                      Notifications ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs font-semibold text-secondary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          'rounded-xl border p-2.5 text-xs',
                          n.read ? 'border-border bg-background' : 'border-secondary/30 bg-secondary-soft'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">{n.title}</span>
                          {n.read && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />}
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </div>

            {/* Profile & Demo Role Switcher Menu */}
            <div className="relative">
              <button
                type="button"
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-on-primary">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </button>

              <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-lg)]"
                >
                  <div className="border-b border-border pb-2.5 px-2">
                    <p className="font-display text-sm font-bold text-foreground">{user.name}</p>
                    <p className="text-[11px] text-muted-foreground">{user.id} • {user.email}</p>
                  </div>
                  <div className="py-2">
                    <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Switch Demo Role
                    </p>
                    {['student', 'parent', 'teacher'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleSwitchRole(r)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold capitalize transition-colors',
                          r === roleKey
                            ? 'bg-primary-soft text-primary'
                            : 'text-foreground hover:bg-muted'
                        )}
                      >
                        <span className="inline-flex items-center gap-2">
                          <UserCheck className="h-3.5 w-3.5" />
                          {r} Dashboard
                        </span>
                        {r === roleKey && <span className="text-[10px]">Active</span>}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-border pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/');
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-destructive hover:bg-destructive/10"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Logout
                    </button>
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {sidebarOpen && (
          <div className="border-b border-border bg-surface p-4 lg:hidden">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium',
                        isActive ? 'bg-primary text-on-primary' : 'text-foreground hover:bg-muted'
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-[1320px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

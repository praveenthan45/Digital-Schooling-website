import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, HelpCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/FormControls';
import { Button } from '@/components/ui/Button';
import { brandConfig } from '@/config/brand.config';
import { useDemoAuth } from '@/context/DemoAuthContext';
import { cn } from '@/utils/cn';

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'teacher', label: 'Teacher' },
];

const ROLE_DEFAULTS = {
  student: { username: 'kavin.student1042', label: 'Student Username', placeholder: 'e.g., kavin.student1042' },
  teacher: { username: 'kavitha.b@kalvinet.edu.in', label: 'Educator Email / Username', placeholder: 'teacher@kalvinet.edu.in' },
};

export function SchoolLoginModal({ open, onClose }) {
  const navigate = useNavigate();
  const { loginAs } = useDemoAuth();
  const [role, setRole] = useState('student');
  const [username, setUsername] = useState(ROLE_DEFAULTS.student.username);
  const [password, setPassword] = useState('demo-preview');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [campusHub, setCampusHub] = useState('Statewide Online (Tamil Nadu)');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setUsername(ROLE_DEFAULTS[nextRole].username);
    setRecoveryMode(false);
    setRecoverySent(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    loginAs(role);
    onClose();
    navigate(`/${role}`);
  };

  const handleRecoverySubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setRecoverySent(true);
  };

  const resetAndClose = () => {
    setRecoveryMode(false);
    setRecoverySent(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title={`${brandConfig.shortName} Online School Login`}
    >
      {recoveryMode ? (
        recoverySent ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
            <h3 className="font-display text-lg font-bold text-foreground">
              Recovery Instructions Previewed
            </h3>
            <p className="text-sm text-muted-foreground">
              In production, a password reset link would be sent for <strong>{username}</strong>.
              Students may also have their password updated by their Learning Coach under Account
              Settings.
            </p>
            <Button variant="primary" onClick={() => setRecoveryMode(false)} className="w-full">
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleRecoverySubmit} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your registered username or email to preview account recovery. For Student
              accounts, a Learning Coach can also reset passwords from their portal.
            </p>
            <Input
              id="recover-id"
              label={ROLE_DEFAULTS[role].label}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setRecoveryMode(false)} className="flex-1">
                Back
              </Button>
              <Button type="submit" variant="primary" className="flex-1">
                Send Reset Link (Demo)
              </Button>
            </div>
          </form>
        )
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="rounded-xl bg-background px-3.5 py-2 text-xs text-muted-foreground">
            Demonstration portal only — select your role to preview the Online School experience.
          </p>

          {/* 2 Portal Roles (Student & Teacher) */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-muted/60 p-1">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRoleChange(r.id)}
                className={cn(
                  'rounded-lg px-2 py-2 text-xs font-semibold transition-colors cursor-pointer',
                  role === r.id
                    ? 'bg-primary text-on-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Input
            id="login-username"
            label={ROLE_DEFAULTS[role].label}
            placeholder={ROLE_DEFAULTS[role].placeholder}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-border-strong bg-surface pl-3.5 pr-11 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2 flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {role === 'teacher' && (
            <Select
              id="login-campus"
              label="Campus / Regional Hub"
              value={campusHub}
              onChange={(e) => setCampusHub(e.target.value)}
            >
              <option>Statewide Online (Tamil Nadu)</option>
              <option>Chennai Central Digital Campus</option>
              <option>Coimbatore Kongu Academy</option>
              <option>Madurai Sangam Digital School</option>
              <option>Tiruchirappalli Cauvery Campus</option>
            </Select>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-foreground">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span>Remember my username</span>
            </label>

            <button
              type="button"
              onClick={() => setRecoveryMode(true)}
              className="font-semibold text-secondary hover:underline"
            >
              Forgot Username or Password?
            </button>
          </div>

          <Button type="submit" variant="primary" className="w-full">
            <Lock className="h-4 w-4" />
            Sign In as {ROLES.find((r) => r.id === role)?.label}
          </Button>

          <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => {
                resetAndClose();
                navigate('/resources/help-center');
              }}
              className="inline-flex items-center gap-1 font-medium hover:text-primary"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Login Help & Tech Support
            </button>
            {role === 'student' && (
              <button
                type="button"
                onClick={() => {
                  resetAndClose();
                  navigate('/enroll');
                }}
                className="font-semibold text-secondary hover:underline cursor-pointer"
              >
                Parent / Guardian? Enroll Now
              </button>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}

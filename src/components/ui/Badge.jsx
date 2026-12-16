import { cn } from '@/utils/cn';

const TONES = {
  primary: 'bg-primary-soft text-primary border-primary/20',
  accent: 'bg-accent-soft text-accent border-accent/20',
  secondary: 'bg-secondary-soft text-secondary border-secondary/20',
  success: 'bg-success-soft text-success border-success/20',
  neutral: 'bg-muted text-muted-foreground border-border',
};

export function Badge({ children, tone = 'primary', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        TONES[tone] || TONES.primary,
        className
      )}
    >
      {children}
    </span>
  );
}

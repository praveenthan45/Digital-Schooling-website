import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover shadow-xs',
  accent: 'bg-accent text-on-accent font-semibold hover:bg-accent-hover shadow-xs',
  secondary: 'bg-secondary text-on-secondary hover:opacity-95 shadow-xs',
  outline: 'border border-border-strong bg-surface text-foreground hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
};

const SIZES = {
  sm: 'min-h-[38px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-sm font-semibold',
  lg: 'min-h-[50px] px-7 py-3 text-base font-semibold',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}

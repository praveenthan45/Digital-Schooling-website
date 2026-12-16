import { cn } from '@/utils/cn';

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-[var(--shadow-xs)]',
        hover &&
          'transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] hover:border-border-strong',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

function useInViewOnce() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

export function RevealSection({ children, className = '' }) {
  const [ref, visible] = useInViewOnce();
  return (
    <div
      ref={ref}
      className={cn(
        'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3',
        className
      )}
    >
      {children}
    </div>
  );
}

export function StaggerGroup({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({ children, className = '' }) {
  const [ref, visible] = useInViewOnce();
  return (
    <div
      ref={ref}
      className={cn(
        'transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2.5',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ImageMaskReveal({ children, className = '' }) {
  return (
    <div
      className={cn(
        'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        className
      )}
    >
      {children}
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { Container } from './Container';

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="border-b border-border bg-surface/70 py-3">
      <Container>
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <li>
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-medium hover:text-primary"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </li>
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={item.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-border-strong" aria-hidden="true" />
                {isLast || !item.path ? (
                  <span aria-current="page" className="font-semibold text-foreground">
                    {item.label}
                  </span>
                ) : (
                  <Link to={item.path} className="font-medium hover:text-primary">
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </nav>
  );
}

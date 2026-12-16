import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { PRIMARY_NAV } from '@/mockData/navigation';
import { FAQ_ITEMS } from '@/mockData/faqs';

export function GlobalSearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const allPages = useMemo(() => {
    const items = [];
    PRIMARY_NAV.forEach((group) => {
      group.columns?.forEach((col) => {
        col.items.forEach((link) => {
          items.push({
            title: link.label,
            category: `${group.label} • ${col.heading}`,
            desc: link.desc,
            path: link.path,
          });
        });
      });
    });
    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allPages.slice(0, 8);

    const pageMatches = allPages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q)
    );

    const faqMatches = FAQ_ITEMS.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    ).map((f) => ({
      title: f.question,
      category: `FAQ • ${f.category}`,
      desc: f.answer.slice(0, 100) + '...',
      path: '/faqs',
    }));

    return [...pageMatches, ...faqMatches].slice(0, 10);
  }, [query, allPages]);

  const handleSelect = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <Modal open={open} onClose={onClose} title="Search School Pages, Programs & FAQs" maxWidth="max-w-2xl">
      <div className="space-y-4">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search e.g. Kindergarten, Fees, Samacheer, Clubs, Technology, TC..."
            aria-label="Global site search"
            className="min-h-[46px] w-full rounded-xl border border-border-strong bg-background pl-10 pr-4 text-sm text-foreground focus:border-secondary focus:outline-none"
          />
        </div>

        <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
          {results.length ? (
            results.map((item) => (
              <button
                key={`${item.path}-${item.title}`}
                type="button"
                onClick={() => handleSelect(item.path)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-transparent p-3 text-left transition-colors hover:border-border hover:bg-muted/60"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                    {item.category}
                  </p>
                  <p className="font-display text-sm font-bold text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No matching pages or FAQs found for “{query}”.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

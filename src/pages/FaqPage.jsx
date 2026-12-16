import { useState } from 'react';
import { Search } from 'lucide-react';
import { FAQ_CATEGORIES } from '@/mockData/faqs';
import { faqService } from '@/services/faqService';
import { useMockQuery } from '@/hooks/useMockQuery';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Accordion } from '@/components/ui/Accordion';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

export function FaqPage() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const { data: faqs, loading } = useMockQuery(
    () => faqService.searchFaqs({ category, query }),
    [category, query]
  );

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Resources', path: '/resources/parents' }, { label: 'FAQs' }]} />
      <div className="py-12 sm:py-16">
      <Container className="max-w-4xl space-y-10">
        <SectionHeader
          eyebrow="Help & FAQs"
          title="Frequently Asked Questions"
          subtitle="Clear answers on Tamil Nadu Samacheer Kalvi, Tamil teaching medium, INR fees, TC/EMIS transfers, and IST schedules."
          align="center"
        />

        <div className="space-y-4">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-4 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              aria-label="Search FAQs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., Samacheer, TC, INR, IST, Tamil)..."
              className="min-h-[48px] w-full rounded-2xl border border-border-strong bg-surface pl-11 pr-4 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
                  category === cat
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Card className="h-40 animate-pulse bg-muted/60" />
        ) : faqs?.length ? (
          <Accordion items={faqs} />
        ) : (
          <Card className="py-10 text-center text-sm text-muted-foreground">
            No matching questions found. Try clearing your search filter.
          </Card>
        )}
      </Container>
      </div>
    </div>
  );
}

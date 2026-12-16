import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';

export function StandaloneSectionPage({ breadcrumbs = [], children }) {
  return (
    <PageTransition>
      <Breadcrumbs items={breadcrumbs} />
      <section className="py-12 sm:py-16">
        <Container className="space-y-12">{children}</Container>
      </section>
    </PageTransition>
  );
}

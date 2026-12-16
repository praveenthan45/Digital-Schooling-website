import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHead } from '@/components/seo/PageHead';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <PageHead
        title="Page Not Found (404) | KalviNet Academy"
        description="The requested page could not be found."
        noIndex
      />
      <Container className="max-w-xl space-y-6">
        <p className="font-display text-6xl font-extrabold text-primary">404</p>
        <h1 className="font-display text-3xl font-bold text-foreground">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          The page you are looking for may have moved or the URL may be mistyped. Use the links
          below to explore our LKG–Class 12 programs, curriculum, or admissions portal.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button variant="accent" to="/">
            Back to Home
          </Button>
          <Button variant="outline" to="/programs">
            Explore Programs
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Link
            to="/faqs"
            className="inline-flex min-h-[44px] items-center px-4 text-sm font-semibold text-secondary hover:underline"
          >
            Visit FAQs
          </Link>
        </div>
      </Container>
    </div>
  );
}

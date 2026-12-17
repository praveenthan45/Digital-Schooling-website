import { brandConfig } from '@/config/brand.config';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageHeroMedia } from '@/components/ui/PageHeroMedia';
import heroAboutStageJpg from '@/assets/images/hero-grade-stage.jpg';
import heroAboutStageWebp from '@/assets/images/hero-grade-stage.webp';

export function AboutPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: 'About Us' }, { label: 'About the School' }]} />
      <div className="py-12 sm:py-16">
      <Container className="space-y-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="About Us"
              title={`Reimagining Schooling Across South India — ${brandConfig.name}`}
              subtitle="We combine the structure of a full-time school with the warmth of Tamil-first teaching, empowering students from LKG to Class 12 across all 38 districts of Tamil Nadu and beyond."
            />
          </div>
          <PageHeroMedia
            webpSrc={heroAboutStageWebp}
            fallbackSrc={heroAboutStageJpg}
            alt="Happy South Indian primary student raising her hand during an interactive online class"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="space-y-2">
            <p className="font-display text-3xl font-extrabold text-primary">
              {brandConfig.metrics.studentsEnrolled}
            </p>
            <p className="font-semibold text-foreground">Students Enrolled</p>
            <p className="text-sm text-muted-foreground">
              Across urban metros and semi-urban/rural towns in South India.
            </p>
          </Card>
          <Card className="space-y-2">
            <p className="font-display text-3xl font-extrabold text-secondary">
              {brandConfig.metrics.tamilNaduDistricts} Districts
            </p>
            <p className="font-semibold text-foreground">Regional Footprint</p>
            <p className="text-sm text-muted-foreground">
              With hybrid weekend practical hubs in Chennai, Coimbatore, Madurai, Trichy, and Puducherry.
            </p>
          </Card>
          <Card className="space-y-2">
            <p className="font-display text-3xl font-extrabold text-accent">
              {brandConfig.metrics.boardPassRate}
            </p>
            <p className="font-semibold text-foreground">Board Exam Success</p>
            <p className="text-sm text-muted-foreground">
              Consistent distinction rates in Class 10 SSLC and Class 12 HSC public exams.
            </p>
          </Card>
        </div>

        <Card className="space-y-4 bg-muted/30">
          <h2 className="font-display text-xl font-bold text-foreground">
            Our Pedagogical Commitment
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Research shows children grasp foundational mathematics, science, and ethics fastest when
            introduced in their mother tongue. {brandConfig.name} champions{' '}
            <strong className="text-foreground">Tamil as the primary teaching language</strong> while
            keeping our digital interface and STEM terminology globally competitive in English.
          </p>
          <div className="pt-2">
            <Button variant="primary" to="/admissions">
              Explore 2026–27 Admissions
            </Button>
          </div>
        </Card>
      </Container>
      </div>
    </div>
  );
}

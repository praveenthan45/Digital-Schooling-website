import { Users, GraduationCap, CheckCircle2 } from 'lucide-react';
import studentOnlineImg from '@/assets/images/student-online-study.jpg';
import studentOnlineWebp from '@/assets/images/student-online-study.webp';
import studentOnlineAvif from '@/assets/images/student-online-study.avif';
import { LEARNING_COACH_RESOURCES, EDUCATOR_PILLARS } from '@/mockData/parentsTeachers';
import { TEACHER_PROFILES } from '@/mockData/homeSections';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PictureImage } from '@/components/ui/PictureImage';

export function ParentsTeachersPage() {
  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'About Us', path: '/about' },
          { label: 'Parents & Educators' },
        ]}
      />

      <div className="py-12 sm:py-16">
        <Container className="space-y-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="Parents & Educators"
                title="A True Partnership Between Learning Coaches & Certified Teachers"
                subtitle="Inspired by global virtual schooling best practices—adapted for South Indian families with Tamil-English communication and evening IST parent connects."
              />
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-md)]">
                <PictureImage
                  avifSrc={studentOnlineAvif}
                  webpSrc={studentOnlineWebp}
                  fallbackSrc={studentOnlineImg}
                  alt="South Indian student learning online with headphones while parent supports nearby"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Parent / Learning Coach Hub */}
          <section className="space-y-6">
            <div className="flex items-center gap-2.5">
              <Users className="h-6 w-6 text-primary" />
              <h2 className="font-display text-2xl font-bold text-foreground">
                Parent (Learning Coach) Resources
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {LEARNING_COACH_RESOURCES.map((res) => (
                <Card key={res.title} hover className="space-y-3">
                  <Badge tone="primary">{res.audience}</Badge>
                  <h3 className="font-display text-lg font-bold text-foreground">{res.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{res.description}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Meet Our Teachers — Unique Portraits */}
          <section id="teachers" className="space-y-6">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-6 w-6 text-secondary" />
              <h2 className="font-display text-2xl font-bold text-foreground">
                Meet Our Certified Tamil-Fluent Educators
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TEACHER_PROFILES.map((t) => (
                <Card key={t.id} hover className="overflow-hidden p-0">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                    <PictureImage
                      avifSrc={t.photo?.avif}
                      webpSrc={t.photo?.webp}
                      fallbackSrc={t.photo?.fallback}
                      alt={`${t.name}, ${t.role}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="space-y-2 p-5">
                    <h3 className="font-display text-base font-bold text-foreground">{t.name}</h3>
                    <p className="text-xs font-semibold text-secondary">{t.role}</p>
                    <p className="text-[11px] text-muted-foreground">{t.qualification}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{t.bio}</p>
                    <p className="border-t border-border pt-2 text-[11px] font-semibold text-foreground">
                      {t.grades} • {t.district}
                    </p>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid gap-6 pt-4 md:grid-cols-2">
              {EDUCATOR_PILLARS.map((pillar) => (
                <Card key={pillar.title} className="space-y-2.5 bg-secondary-soft/40 border-secondary/20">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
                    <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{pillar.detail}</p>
                </Card>
              ))}
            </div>
          </section>
        </Container>
      </div>
    </PageTransition>
  );
}

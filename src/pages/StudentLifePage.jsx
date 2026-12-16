import { Sparkles, Clock, Calendar } from 'lucide-react';
import studentArtsImg from '@/assets/images/student-arts.jpg';
import studentArtsWebp from '@/assets/images/student-arts.webp';
import studentArtsAvif from '@/assets/images/student-arts.avif';
import { STUDENT_CLUBS, STUDENT_EVENTS } from '@/mockData/studentLife';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PictureImage } from '@/components/ui/PictureImage';

export function StudentLifePage() {
  return (
    <PageTransition>
      <Breadcrumbs items={[{ label: 'Student Life' }, { label: 'Clubs & Experience' }]} />

      <div className="py-12 sm:py-16">
        <Container className="space-y-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="Student Life & Community"
                title="Beyond Textbooks: Tamil Culture, Music, STEM Guilds & Friendship"
                subtitle="Digital schooling does not mean learning alone. Students connect in live afternoon IST clubs, music circles, debates, coding sprints, and annual cultural celebrations."
              />
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow-md)]">
                <PictureImage
                  avifSrc={studentArtsAvif}
                  webpSrc={studentArtsWebp}
                  fallbackSrc={studentArtsImg}
                  alt="Smiling South Indian student playing acoustic guitar in a music and arts club"
                  className="aspect-[4/3] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {STUDENT_CLUBS.map((club) => (
              <Card key={club.id} hover className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="secondary">{club.category}</Badge>
                  <span className="text-xs font-semibold text-muted-foreground">{club.grades}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">{club.name}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{club.description}</p>
                <p className="flex items-center gap-2 border-t border-border pt-3 text-xs font-semibold text-primary">
                  <Clock className="h-4 w-4" />
                  {club.scheduleIST}
                </p>
              </Card>
            ))}
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              <h2 className="font-display text-2xl font-bold text-foreground">
                Annual Cultural & Academic Calendar Events
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STUDENT_EVENTS.map((ev) => (
                <Card key={ev.title} className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                    <Calendar className="h-4 w-4" />
                    {ev.month}
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground">{ev.title}</h3>
                  <p className="text-xs text-muted-foreground">{ev.format}</p>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </PageTransition>
  );
}

import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { PictureImage } from '@/components/ui/PictureImage';

export function EditorialPageTemplate({
  breadcrumbs = [],
  eyebrow,
  title,
  subtitle,
  primaryCta = { label: 'Apply Now', to: '/admissions/apply' },
  secondaryCta = { label: 'Enroll Now', to: '/enroll' },
  heroMedia = null,
  highlights = [],
  sections = [],
  relatedLinks = [],
}) {
  return (
    <PageTransition>
      <Breadcrumbs items={breadcrumbs} />

      {/* Page Hero */}
      <section className="border-b border-border bg-background py-12 sm:py-16">
        <Container>
          <div className={heroMedia ? 'grid items-center gap-10 lg:grid-cols-12' : ''}>
            <div className={heroMedia ? 'space-y-5 lg:col-span-7' : 'max-w-3xl space-y-5'}>
              {eyebrow && (
                <p className="text-xs font-bold uppercase tracking-widest text-secondary">
                  {eyebrow}
                </p>
              )}
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {title}
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                {subtitle}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                {primaryCta && (
                  <Button variant="accent" to={primaryCta.to}>
                    {primaryCta.label}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
                {secondaryCta && (
                  <Button variant="outline" to={secondaryCta.to}>
                    {secondaryCta.label}
                  </Button>
                )}
              </div>
            </div>

            {heroMedia && (
              <div className="relative mx-auto w-full max-w-[420px] lg:col-span-5">
                {/* K12-Inspired Soft Sky-Blue Organic Backdrop */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[44%_56%_58%_42%/46%_40%_60%_54%] bg-[#38BDF8]/25 sm:-inset-4"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-2 h-full w-full rounded-[38%_62%_50%_50%/52%_42%_58%_48%] bg-[#0EA5E9]/20"
                />
                <div className="relative overflow-hidden rounded-[28px] border-4 border-white bg-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.18)]">
                  <PictureImage
                    webpSrc={heroMedia.webp}
                    fallbackSrc={heroMedia.jpg}
                    alt={heroMedia.alt}
                    priority
                    width={640}
                    height={480}
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Key Highlights Strip */}
      {highlights.length > 0 && (
        <section className="border-b border-border bg-surface py-10">
          <Container>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {highlights.map((item) => (
                <div key={item.title} className="space-y-1.5">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                    <span>{item.title}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Structured Content Sections */}
      {sections.length > 0 && (
        <section className="py-14 sm:py-20">
          <Container className="space-y-14">
            {sections.map((sec, idx) => (
              <div
                key={sec.heading}
                className="grid gap-8 border-b border-border pb-12 last:border-b-0 last:pb-0 lg:grid-cols-12"
              >
                <div className="space-y-3 lg:col-span-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    {sec.heading}
                  </h2>
                  {sec.summary && (
                    <p className="text-sm leading-relaxed text-muted-foreground">{sec.summary}</p>
                  )}
                </div>

                <div className="space-y-6 lg:col-span-8">
                  {sec.paragraphs?.length > 0 && (
                    <div className="space-y-4">
                      {sec.paragraphs.map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-base leading-relaxed text-foreground/90"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  )}

                  {sec.items?.length > 0 && (
                    <div className="grid gap-5 border-t border-border/70 pt-6 sm:grid-cols-2">
                      {sec.items.map((card) => (
                        <div
                          key={card.title}
                          className="space-y-1.5 border-l-2 border-secondary/40 pl-4"
                        >
                          {card.meta && (
                            <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                              {card.meta}
                            </p>
                          )}
                          <h3 className="font-display text-base font-bold text-foreground">
                            {card.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {card.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </Container>
        </section>
      )}

      {/* Related Navigation */}
      {relatedLinks.length > 0 && (
        <section className="border-t border-border bg-surface py-12">
          <Container className="space-y-5">
            <h2 className="font-display text-lg font-bold text-foreground">Continue Exploring</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center justify-between rounded-xl border border-border bg-background p-4 transition-colors hover:border-secondary"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-foreground">{link.label}</p>
                    <p className="text-xs text-muted-foreground">{link.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-secondary" />
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </PageTransition>
  );
}

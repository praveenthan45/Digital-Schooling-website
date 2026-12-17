import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { PictureImage } from '@/components/ui/PictureImage';
import { cn } from '@/utils/cn';

function SplitMediaBlock({ media, align = 'left' }) {
  if (!media) return null;
  return (
    <div
      className={cn(
        'relative mx-auto w-full max-w-[400px] lg:col-span-5',
        align === 'left' ? 'lg:order-1' : 'lg:order-2'
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute -inset-3 -rotate-2 rounded-[36px] sm:-inset-4',
          media.backdrop || 'bg-[#38BDF8]/25'
        )}
      />
      <div className="relative overflow-hidden rounded-[28px] border-4 border-white bg-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.16)]">
        <PictureImage
          webpSrc={media.webp}
          fallbackSrc={media.jpg}
          alt={media.alt}
          width={640}
          height={480}
          className="aspect-[4/3] w-full object-cover object-top"
        />
      </div>
    </div>
  );
}

export function EditorialPageTemplate({
  breadcrumbs = [],
  eyebrow,
  title,
  subtitle,
  primaryCta = { label: 'Apply Now', to: '/admissions/apply' },
  secondaryCta = { label: 'Enroll Now', to: '/enroll' },
  heroMedia = null,
  sectionMedia = [],
  highlights = [],
  sections = [],
  relatedLinks = [],
}) {
  const firstSection = sections[0];
  const extraSections = sections.slice(1);
  const firstHalfItems = firstSection?.items?.slice(0, 2) || [];
  const secondHalfItems = firstSection?.items?.slice(2) || [];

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

      {/* Alternating Image + Concise 2-3 Line Explanation Blocks */}
      {firstSection && (
        <section className="py-14 sm:py-20">
          <Container className="space-y-16 sm:space-y-20">
            {/* Block 1: Image on LEFT, Explanation + Key Points on RIGHT */}
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <SplitMediaBlock media={sectionMedia[0]} align="left" />

              <div className="space-y-5 lg:order-2 lg:col-span-7">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Key Approach
                  </p>
                  <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                    {firstSection.heading}
                  </h2>
                  {firstSection.paragraphs?.[0] && (
                    <p className="text-base leading-relaxed text-muted-foreground">
                      {firstSection.paragraphs[0]}
                    </p>
                  )}
                </div>

                {firstHalfItems.length > 0 && (
                  <div className="grid gap-4 pt-2 sm:grid-cols-2">
                    {firstHalfItems.map((card) => (
                      <div
                        key={card.title}
                        className="space-y-1.5 border-l-2 border-secondary/50 pl-4"
                      >
                        {card.meta && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                            {card.meta}
                          </p>
                        )}
                        <h3 className="font-display text-base font-bold text-foreground">
                          {card.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">{card.desc}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Block 2: Explanation + Key Points on LEFT, Different Image on RIGHT */}
            {(firstSection.paragraphs?.[1] || secondHalfItems.length > 0) && (
              <div className="grid items-center gap-10 border-t border-border pt-14 lg:grid-cols-12">
                <SplitMediaBlock media={sectionMedia[1]} align="right" />

                <div className="space-y-5 lg:order-1 lg:col-span-7">
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                      How It Helps Families
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                      {firstSection.summary || 'Designed for South Indian Students'}
                    </h2>
                    {firstSection.paragraphs?.[1] && (
                      <p className="text-base leading-relaxed text-muted-foreground">
                        {firstSection.paragraphs[1]}
                      </p>
                    )}
                  </div>

                  {secondHalfItems.length > 0 && (
                    <div className="grid gap-4 pt-2 sm:grid-cols-2">
                      {secondHalfItems.map((card) => (
                        <div
                          key={card.title}
                          className="space-y-1.5 border-l-2 border-accent pl-4"
                        >
                          {card.meta && (
                            <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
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
            )}

            {/* Any Additional Sections */}
            {extraSections.map((sec, idx) => (
              <div
                key={sec.heading}
                className="grid gap-8 border-t border-border pt-12 lg:grid-cols-12"
              >
                <div className="space-y-2 lg:col-span-4">
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    {sec.heading}
                  </h2>
                  {sec.summary && (
                    <p className="text-sm leading-relaxed text-muted-foreground">{sec.summary}</p>
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                  {sec.items?.map((card) => (
                    <div key={card.title} className="space-y-1.5 border-l-2 border-border pl-4">
                      <h3 className="font-display text-base font-bold text-foreground">
                        {card.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{card.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Container>
        </section>
      )}

      {/* Related Navigation Strip */}
      {relatedLinks.length > 0 && (
        <section className="border-t border-border bg-surface py-12">
          <Container>
            <h2 className="mb-6 font-display text-lg font-bold text-foreground">
              Continue Exploring
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map((lnk) => (
                <Link
                  key={lnk.path}
                  to={lnk.path}
                  className="group flex items-center justify-between rounded-2xl border border-border bg-background p-5 transition-colors hover:border-secondary"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-foreground group-hover:text-secondary">
                      {lnk.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{lnk.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-secondary transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </PageTransition>
  );
}

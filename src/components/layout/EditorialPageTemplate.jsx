import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { PictureImage } from '@/components/ui/PictureImage';
import { cn } from '@/utils/cn';

export function EditorialPageTemplate({
  breadcrumbs = [],
  eyebrow,
  title,
  subtitle,
  primaryCta = { label: 'Apply Now', to: '/admissions/apply' },
  secondaryCta = { label: 'Enroll Now', to: '/enroll' },
  heroMedia = null,
  layoutVariant = 'editorial',
  highlights = [],
  sections = [],
  relatedLinks = [],
}) {
  const firstSection = sections[0];
  const extraSections = sections.slice(1);
  const allFirstItems = firstSection?.items || [];

  const isSpecs = layoutVariant === 'specs';
  const isTimeline = layoutVariant === 'timeline';
  const isTrust = layoutVariant === 'trust';

  return (
    <PageTransition>
      <Breadcrumbs items={breadcrumbs} />

      {/* Page Hero */}
      <section
        className={cn(
          'border-b border-border py-12 sm:py-16',
          isSpecs ? 'bg-[#F4F7FB]' : 'bg-background'
        )}
      >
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

      {/* Highlights Strip (Varied by layoutVariant) */}
      {highlights.length > 0 && (
        <section
          className={cn(
            'border-b border-border py-10 sm:py-12',
            isSpecs ? 'bg-background' : 'bg-surface'
          )}
        >
          <Container>
            {isTrust ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {highlights.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border/80 bg-background p-6 shadow-[var(--shadow-xs)]"
                  >
                    <div className="flex items-center gap-2.5 font-display text-base font-bold text-primary">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-secondary" />
                      <span>{item.title}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            ) : isSpecs ? (
              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
                {highlights.map((item, idx) => (
                  <div
                    key={item.title}
                    className="grid gap-2 px-6 py-4 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="flex items-center gap-3 font-display text-sm font-bold text-primary sm:col-span-5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EAF2FF] text-xs font-bold text-secondary">
                        0{idx + 1}
                      </span>
                      <span>{item.title}</span>
                    </div>
                    <p className="text-sm text-muted-foreground sm:col-span-7">{item.desc}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {highlights.map((item) => (
                  <div key={item.title} className="space-y-1.5 border-l-2 border-secondary/40 pl-4">
                    <div className="flex items-center gap-2 font-display text-base font-bold text-foreground">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* Main Content Section (Distinct structure per layoutVariant) */}
      {firstSection && (
        <section className="py-14 sm:py-20">
          <Container className="space-y-14 sm:space-y-16">
            {isTimeline ? (
              <>
                <div className="max-w-3xl space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Step-by-Step Guide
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

                {allFirstItems.length > 0 && (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {allFirstItems.map((card, idx) => (
                      <div
                        key={card.title}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-white p-6 shadow-[var(--shadow-xs)]"
                      >
                        <div className="space-y-3">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                            {idx + 1}
                          </span>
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
                      </div>
                    ))}
                  </div>
                )}

                {firstSection.paragraphs?.[1] && (
                  <div className="rounded-3xl border border-sky-200/70 bg-[#EAF5FF]/60 p-6 sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                      {firstSection.summary || 'Key Takeaway for Families'}
                    </p>
                    <p className="mt-2 max-w-4xl text-base leading-relaxed text-foreground">
                      {firstSection.paragraphs[1]}
                    </p>
                  </div>
                )}
              </>
            ) : isSpecs ? (
              <>
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-3 py-1 text-xs font-bold text-secondary">
                      <Layers className="h-3.5 w-3.5" />
                      Structured Overview
                    </span>
                    <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                      {firstSection.heading}
                    </h2>
                    {firstSection.paragraphs?.map((p, i) => (
                      <p key={i} className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {p}
                      </p>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                    {allFirstItems.map((card) => (
                      <div
                        key={card.title}
                        className="rounded-2xl border border-border bg-[#F8FAFC] p-5"
                      >
                        {card.meta && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                            {card.meta}
                          </p>
                        )}
                        <h3 className="mt-1 font-display text-base font-bold text-primary">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {card.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : isTrust ? (
              <>
                <div className="grid gap-10 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                      How It Works in Practice
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                      {firstSection.heading}
                    </h2>
                    {firstSection.paragraphs?.map((p, i) => (
                      <p key={i} className="text-base leading-relaxed text-muted-foreground">
                        {p}
                      </p>
                    ))}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                    {allFirstItems.map((card) => (
                      <div
                        key={card.title}
                        className="rounded-2xl border border-border bg-white p-5 shadow-[var(--shadow-xs)]"
                      >
                        {card.meta && (
                          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                            {card.meta}
                          </p>
                        )}
                        <h3 className="mt-1 font-display text-base font-bold text-foreground">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {card.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* editorial */
              <>
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                      Core Educational Principles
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
                  {firstSection.paragraphs?.[1] && (
                    <div className="flex items-center lg:col-span-6">
                      <div className="rounded-2xl border-l-4 border-primary bg-[#F4F7FB] p-6">
                        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                          {firstSection.summary || 'Designed for South Indian Students'}
                        </p>
                        <p className="mt-2 text-base leading-relaxed text-foreground">
                          {firstSection.paragraphs[1]}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {allFirstItems.length > 0 && (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {allFirstItems.map((card, idx) => (
                      <div
                        key={card.title}
                        className="rounded-2xl border border-border bg-white p-5"
                      >
                        <span className="font-display text-xs font-bold text-secondary">
                          0{idx + 1}
                        </span>
                        <h3 className="mt-1.5 font-display text-base font-bold text-foreground">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {card.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Any Additional Sections */}
            {extraSections.map((sec) => (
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

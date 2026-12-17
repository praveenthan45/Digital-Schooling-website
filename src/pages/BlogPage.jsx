import { useState } from 'react';
import { BookOpen, Calendar } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PageTransition } from '@/components/ui/PageTransition';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';
import { PageHeroMedia } from '@/components/ui/PageHeroMedia';
import heroBlogJpg from '@/assets/images/hero-blog-reading.jpg';
import heroBlogWebp from '@/assets/images/hero-blog-reading.webp';

const BLOG_POSTS = [
  {
    id: 'b1',
    category: 'Pedagogy',
    date: 'December 2026',
    title: 'Why Explaining Science & Maths in Tamil First Builds Stronger Analytical Thinkers',
    excerpt:
      'When students grasp conceptual logic in their mother tongue before memorizing English exam terms, retention and curiosity rise dramatically.',
    body: 'Across Tamil Nadu, bright students often struggle not with mathematics or physics itself, but with decoding unfamiliar English phrasing under exam pressure. Our bilingual bridge approach teaches the core intuition in natural Tamil, then maps every term directly to Samacheer Kalvi English keywords.',
  },
  {
    id: 'b2',
    category: 'Parent Guide',
    date: 'November 2026',
    title: 'How to Design a Calm, Distraction-Free Study Corner at Home',
    excerpt:
      'Practical lighting, chair-height, and 20-20-20 eye-rest habits for LKG to Class 12 digital learners.',
    body: 'A dedicated desk near natural daylight, a simple headset, and consistent IST morning start times help children transition smoothly into learning mode without the exhaustion of a 6 AM commute.',
  },
  {
    id: 'b3',
    category: 'Board Exams',
    date: 'October 2026',
    title: 'Class 10 SSLC & Class 12 HSC: Balancing Board Blueprints with Entrance Prep',
    excerpt:
      'A realistic weekly schedule for Tamil Nadu Higher Secondary students preparing for TNEA, NEET, and CUET.',
    body: 'Consistent unit-by-unit revision from June through December prevents last-minute January stress. Combining Samacheer Kalvi blueprint mock tests with evening doubt clinics keeps both board scores and competitive fundamentals strong.',
  },
];

export function BlogPage() {
  const [cat, setCat] = useState('All');
  const [activePost, setActivePost] = useState(null);

  const categories = ['All', 'Pedagogy', 'Parent Guide', 'Board Exams'];
  const filtered = cat === 'All' ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === cat);

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Resources', path: '/resources/parents' },
          { label: 'Blog' },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container className="space-y-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                School Journal
              </p>
              <h1 className="font-display text-3xl font-extrabold text-foreground sm:text-4xl lg:text-5xl">
                Insights on Tamil-First Learning &amp; South Indian Education
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Practical articles for parents and students on Tamil pedagogy, board exam rhythm,
                and healthy digital study habits.
              </p>
            </div>
            <PageHeroMedia
              webpSrc={heroBlogWebp}
              fallbackSrc={heroBlogJpg}
              alt="South Indian mother and daughter reading an educational article together on a laptop"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={cn(
                  'min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold',
                  cat === c
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-surface text-muted-foreground hover:text-foreground'
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {filtered.map((post) => (
              <Card key={post.id} hover className="flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-bold text-secondary">{post.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {post.date}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-foreground">{post.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary"
                >
                  <BookOpen className="h-4 w-4" />
                  Read Article
                </button>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <Modal
        open={Boolean(activePost)}
        onClose={() => setActivePost(null)}
        title={activePost?.title || 'Article'}
      >
        {activePost && (
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase text-secondary">
              {activePost.category} • {activePost.date}
            </p>
            <p className="text-sm leading-relaxed text-foreground">{activePost.body}</p>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}

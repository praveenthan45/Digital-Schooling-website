import { lazy, Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { PageHead } from '@/components/seo/PageHead';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useScrollToTop } from '@/hooks/useScrollToTop';

const CounsellingModal = lazy(() =>
  import('@/components/interactive/CounsellingModal').then((m) => ({ default: m.CounsellingModal }))
);
const GlobalSearchModal = lazy(() =>
  import('@/components/interactive/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);
const SchoolLoginModal = lazy(() =>
  import('@/components/interactive/SchoolLoginModal').then((m) => ({ default: m.SchoolLoginModal }))
);
const KalviAiWidget = lazy(() =>
  import('@/components/interactive/KalviAiWidget').then((m) => ({ default: m.KalviAiWidget }))
);

export function MainLayout() {
  const [counsellingOpen, setCounsellingOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  useScrollToTop();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PageHead />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Skip to main content
      </a>

      <Navbar
        onOpenCounselling={() => setCounsellingOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main id="main-content" className="flex-1">
        <Outlet
          context={{
            openCounselling: () => setCounsellingOpen(true),
            openSearch: () => setSearchOpen(true),
            openLogin: () => setLoginOpen(true),
          }}
        />
      </main>

      <Footer />

      <Suspense fallback={null}>
        {counsellingOpen && (
          <CounsellingModal open={counsellingOpen} onClose={() => setCounsellingOpen(false)} />
        )}
        {searchOpen && (
          <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
        )}
        {loginOpen && (
          <SchoolLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
        )}
        <KalviAiWidget />
      </Suspense>
    </div>
  );
}

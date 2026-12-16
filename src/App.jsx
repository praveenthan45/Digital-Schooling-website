import { DemoAuthProvider } from '@/context/DemoAuthContext';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { AppRouter } from '@/routes/AppRouter';

export default function App() {
  return (
    <ErrorBoundary>
      <DemoAuthProvider>
        <AppRouter />
      </DemoAuthProvider>
    </ErrorBoundary>
  );
}

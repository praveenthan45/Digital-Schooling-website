import { Component } from 'react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16 text-center">
          <Container className="max-w-lg space-y-5 rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-md)]">
            <p className="text-xs font-bold uppercase tracking-wider text-destructive">
              Application Recovery
            </p>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Something went wrong while loading this view
            </h1>
            <p className="text-sm text-muted-foreground">{this.state.message}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={() => window.location.assign('/')}>
                Return to Homepage
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Reload Page
              </Button>
            </div>
          </Container>
        </div>
      );
    }

    return this.props.children;
  }
}

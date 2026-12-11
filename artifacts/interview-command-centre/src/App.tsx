import { useEffect, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Eye, Loader2, LogIn, X } from 'lucide-react';
import { useAuth } from '@workspace/replit-auth-web';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DemoProvider, useDemo } from '@/lib/demo-context';
import NotFound from '@/pages/not-found';
import SignInScreen from '@/pages/sign-in';
import Timeline from '@/pages/timeline';
import Paste from '@/pages/paste';
import ItemDetail from '@/pages/item';
import NeedsDate from '@/pages/needs-date';
import SettingsPage from '@/pages/settings';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function AppFooter() {
  return (
    <footer
      data-testid="app-footer"
      className="w-full border-t border-border/70 bg-background/90 py-3 px-4 text-center text-xs text-muted-foreground"
    >
      Built for Vibe Forge by Komma Sasikumar Yadav.
    </footer>
  );
}

function DemoBanner({ onSignIn, onExit }: { onSignIn: () => void; onExit: () => void }) {
  return (
    <div
      data-testid="demo-banner"
      className="w-full bg-[hsl(254_60%_94%)] border-b border-primary/20 px-4 py-2 text-xs text-foreground flex flex-wrap items-center justify-between gap-2"
    >
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Eye className="h-3.5 w-3.5 text-primary shrink-0" />
        Demo mode — exploring with sample data (changes are local and do not touch real accounts).
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="button-demo-sign-in"
          onClick={onSignIn}
          className="h-7 px-3 rounded-full bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1 hover:opacity-95 transition"
        >
          <LogIn className="h-3 w-3" /> Sign in
        </button>
        <button
          type="button"
          data-testid="button-exit-demo"
          onClick={onExit}
          className="h-7 px-2.5 rounded-full bg-card border border-border text-foreground font-medium inline-flex items-center gap-1 hover:bg-secondary transition"
        >
          <X className="h-3 w-3" /> Exit demo
        </button>
      </div>
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Timeline} />
        <Route path="/paste" component={Paste} />
        <Route path="/items/:id" component={ItemDetail} />
        <Route path="/needs-date" component={NeedsDate} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function AuthGate() {
  const { isLoading, isAuthenticated, login } = useAuth();
  const { isDemo, enterDemo, exitDemo } = useDemo();

  useEffect(() => {
    if (isAuthenticated && isDemo) {
      exitDemo();
    }
  }, [isAuthenticated, isDemo, exitDemo]);

  if (isLoading && !isDemo) {
    return (
      <div className="min-h-[100dvh] w-full bg-background flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm font-medium">Checking session…</p>
          </div>
        </div>
        <AppFooter />
      </div>
    );
  }

  if (!isAuthenticated && !isDemo) {
    return (
      <div className="min-h-[100dvh] w-full bg-background flex flex-col">
        <SignInScreen onSignIn={login} onViewDemo={enterDemo} />
        <AppFooter />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-background flex flex-col">
      {!isAuthenticated && isDemo && <DemoBanner onSignIn={login} onExit={exitDemo} />}
      <div className="flex-1 flex flex-col">
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
      </div>
      <AppFooter />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DemoProvider>
          <AuthGate />
          <Toaster />
        </DemoProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

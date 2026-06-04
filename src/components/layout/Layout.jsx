import Header from './Header';
import ErrorBoundary from '../ui/ErrorBoundary';
import ChatWidget from '../ui/ChatWidget';

export default function Layout({ children, hideWidget = false }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Skip navigation — visible only on keyboard focus */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary-400 focus:text-white focus:rounded-lg focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1" role="main">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <footer className="border-t border-border-color py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-xs text-text-muted">
          ChefAI — Powered by Gemini AI · Smart Cooking Assistant
        </div>
      </footer>
      {!hideWidget && (
        <ErrorBoundary>
          <ChatWidget />
        </ErrorBoundary>
      )}
    </div>
  );
}

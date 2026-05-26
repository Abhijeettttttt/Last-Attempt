import { useEffect, useCallback } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { NationalExamsPage } from './pages/NationalExamsPage';
import { StateExamsPage } from './pages/StateExamsPage';
import { ExamDetailPage } from './pages/ExamDetailPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToAnchor() {
  const { hash } = useLocation();

  const smoothScroll = useCallback((targetElement: HTMLElement) => {
    const startPosition = window.scrollY;
    const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY;
    const distance = targetPosition - startPosition;
    const maxDuration = 500; // max 500ms as per requirement 7.4
    const duration = Math.min(Math.abs(distance) * 0.5, maxDuration);
    let startTime: number | null = null;

    function step(currentTime: number) {
      if (startTime === null) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, startPosition + distance * eased);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (hash) {
      // Small delay to ensure DOM is ready after route change
      const timeoutId = setTimeout(() => {
        const element = document.querySelector(hash);
        if (element instanceof HTMLElement) {
          smoothScroll(element);
        }
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [hash, smoothScroll]);

  return null;
}

function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background text-text overflow-x-hidden max-w-full">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <Header currentPath={location.pathname} />
      <ScrollToAnchor />
      <main id="main-content" className="flex-1 pt-16 overflow-x-hidden" role="main">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/national" element={<NationalExamsPage />} />
            <Route path="/state" element={<StateExamsPage />} />
            <Route path="/exam/:slug" element={<ExamDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppLayout />
    </ThemeProvider>
  );
}

export default App;

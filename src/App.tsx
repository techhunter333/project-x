import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { WaveCanvas } from './components/WaveCanvas';
import { Footer, Header, Sidebar } from './components/LayoutChrome';
import { CommandPalette } from './components/CommandPalette';
import { AutoTranslator } from './components/AutoTranslator';
import { HomePage } from './pages/HomePage';
import {
  AllToolsPage,
  CategoryPage,
  FavoritesPage,
  RecentPage,
  SettingsPage
} from './pages/DirectoryPages';
import { ToolPage } from './pages/ToolPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function ScrollProgressBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setPct(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div id="scrollProgress" style={{ width: `${pct}%` }} />;
}

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className="sxi-toast" role="status" aria-live="polite">
      <Check size={14} style={{ color: 'var(--accent-green)' }} />
      <span>{toast.message}</span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTopOnRoute />
        <ScrollProgressBar />
        <WaveCanvas variant="background" className="sxi-bg-canvas" />
        <div className="app-root">
          <Header />
          <div className="sxi-shell">
            <Sidebar />
            <div className="sxi-main-wrap">
              <main style={{ flex: 1 }}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/tools" element={<AllToolsPage />} />
                  <Route path="/tools/:toolId" element={<ToolPage />} />
                  <Route path="/tool/:toolId" element={<ToolPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="/recent" element={<RecentPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/:category" element={<CategoryPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </div>
        </div>
        <CommandPalette />
        <ToastBanner />
        <AutoTranslator />
      </AppProvider>
    </BrowserRouter>
  );
}

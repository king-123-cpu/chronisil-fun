import { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HistoryChronicle } from './components/HistoryChronicle';
import { LabSection } from './components/LabSection';
import { MatrixOverlay } from './components/MatrixOverlay';
import { NewsRadar } from './components/NewsRadar';
import { NewsTicker } from './components/NewsTicker';
import { RandomNewsModal, type RandomPickPayload } from './components/RandomNewsModal';
import { useNewsFeed } from './hooks/useNewsFeed';

const THEME_KEY = 'chronisil-theme';
const BEST_REFLEX_KEY = 'chronisil-best-reflex';

function loadInitialTheme(): 'dark' | 'light' {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadBestReflex(): number | null {
  try {
    const raw = localStorage.getItem(BEST_REFLEX_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [matrixActive, setMatrixActive] = useState(false);
  const [bestReflexMs, setBestReflexMs] = useState<number | null>(loadBestReflex);
  const [randomPick, setRandomPick] = useState<RandomPickPayload | null>(null);

  const {
    data,
    loading,
    refreshing,
    error,
    refresh,
    savedItems,
    savedUrls,
    toggleSave,
  } = useNewsFeed();

  const newsItems = data?.items ?? [];
  const historyItems = data?.history ?? [];
  const sources = data?.sources ?? [];
  const onlineSourceCount = sources.filter((s) => s.ok).length;
  const todayFallback = new Date();
  const dateLabel =
    data?.dateLabel ??
    `${String(todayFallback.getMonth() + 1).padStart(2, '0')}月${String(todayFallback.getDate()).padStart(2, '0')}日`;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#ECEFF3' : '#08090B');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let nextX = window.innerWidth * 0.5;
    let nextY = window.innerHeight * 0.24;
    let pending = false;

    const flush = () => {
      document.documentElement.style.setProperty('--mx', `${nextX}px`);
      document.documentElement.style.setProperty('--my', `${nextY}px`);
      pending = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      nextX = e.clientX;
      nextY = e.clientY;
      if (!pending) {
        pending = true;
        rafId = requestAnimationFrame(flush);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleNewBestReflex = useCallback((ms: number) => {
    setBestReflexMs(ms);
    try {
      localStorage.setItem(BEST_REFLEX_KEY, String(ms));
    } catch {
      // ignore
    }
  }, []);

  const handleJumpToLab = useCallback(() => {
    const el = document.querySelector('#lab');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleRandomPick = useCallback(() => {
    const pool: RandomPickPayload[] = [
      ...newsItems.map((item) => ({ kind: 'news' as const, item })),
      ...historyItems.map((item) => ({ kind: 'history' as const, item })),
    ];
    if (pool.length === 0) return;
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && randomPick) {
      let guard = 0;
      while (next.item.id === randomPick.item.id && guard < 6) {
        next = pool[Math.floor(Math.random() * pool.length)];
        guard += 1;
      }
    }
    setRandomPick(next);
  }, [newsItems, historyItems, randomPick]);

  return (
    <>
      <div className="bg-stage" aria-hidden="true">
        <div className="bg-grid" />
        <div className="bg-spotlight" />
        <div className="bg-vignette" />
      </div>

      <div className="app-shell">
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenPalette={() => setPaletteOpen(true)}
        />

        <NewsTicker items={newsItems} />

        <main>
          <Hero
            bestReflexMs={bestReflexMs}
            onlineSourceCount={onlineSourceCount}
            totalSourceCount={sources.length}
            totalStories={newsItems.length}
            historyCount={historyItems.length}
            refreshing={refreshing || loading}
            onRefresh={refresh}
            onRandomPick={handleRandomPick}
            onJumpToLab={handleJumpToLab}
          />

          <NewsRadar
            items={newsItems}
            savedItems={savedItems}
            savedUrls={savedUrls}
            sources={sources}
            syncedAt={data?.syncedAt}
            cached={data?.cached}
            loading={loading}
            refreshing={refreshing}
            error={error}
            onRefresh={refresh}
            onToggleSave={toggleSave}
            onRandomPick={handleRandomPick}
          />

          <HistoryChronicle
            dateLabel={dateLabel}
            items={historyItems}
            loading={loading}
          />

          <LabSection
            theme={theme}
            bestReflexMs={bestReflexMs}
            newsItems={newsItems}
            historyItems={historyItems}
            onNewBestReflex={handleNewBestReflex}
            onToggleTheme={handleToggleTheme}
            onTriggerMatrix={() => setMatrixActive(true)}
            onRandomPick={handleRandomPick}
          />
        </main>

        <Footer />
      </div>

      <CommandPalette
        open={paletteOpen}
        theme={theme}
        newsItems={newsItems}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={handleToggleTheme}
        onTriggerMatrix={() => setMatrixActive(true)}
        onRefreshNews={refresh}
        onRandomPick={handleRandomPick}
      />

      <RandomNewsModal
        pick={randomPick}
        onClose={() => setRandomPick(null)}
        onNext={handleRandomPick}
      />

      <MatrixOverlay active={matrixActive} onClose={() => setMatrixActive(false)} />
    </>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LabSection } from './components/LabSection';
import { MatrixOverlay } from './components/MatrixOverlay';
import { NowBento } from './components/NowBento';
import { Timeline } from './components/Timeline';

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

  // Sync theme attribute, meta theme-color & localStorage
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

  // Global Ctrl+K / Cmd+K shortcut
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

  // Pointer-tracking radial spotlight without React re-renders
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

        <main>
          <Hero
            bestReflexMs={bestReflexMs}
            onOpenPalette={() => setPaletteOpen(true)}
            onJumpToLab={handleJumpToLab}
          />
          <Timeline />
          <LabSection
            theme={theme}
            bestReflexMs={bestReflexMs}
            onNewBestReflex={handleNewBestReflex}
            onToggleTheme={handleToggleTheme}
            onTriggerMatrix={() => setMatrixActive(true)}
          />
          <NowBento />
        </main>

        <Footer />
      </div>

      <CommandPalette
        open={paletteOpen}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={handleToggleTheme}
        onTriggerMatrix={() => setMatrixActive(true)}
      />

      <MatrixOverlay active={matrixActive} onClose={() => setMatrixActive(false)} />
    </>
  );
}

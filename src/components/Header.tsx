import { Command, Moon, Sun } from 'lucide-react';
import { SITE_PROFILE } from '../data/siteData';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenPalette: () => void;
}

export function Header({ theme, onToggleTheme, onOpenPalette }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand-link" aria-label={SITE_PROFILE.brand}>
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>{SITE_PROFILE.brand}</span>
          <span className="brand-pulse" aria-hidden="true" />
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#radar" className="nav-link">
            <span className="nav-idx">01</span>RADAR
          </a>
          <a href="#chronicle" className="nav-link">
            <span className="nav-idx">02</span>TODAY
          </a>
          <a href="#lab" className="nav-link">
            <span className="nav-idx">03</span>LAB
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            title="Command Palette (Ctrl+K / ⌘K)"
          >
            <Command size={13} />
            <span className="cmd-label">CMD</span>
            <kbd className="kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? '切换浅色模式' : '切换暗夜模式'}
          >
            {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            <span className="cmd-label">{theme === 'dark' ? 'LIGHT' : 'DARK'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

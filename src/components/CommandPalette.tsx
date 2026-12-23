import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Clock,
  Dices,
  ExternalLink,
  History,
  Moon,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  TerminalSquare,
  Timer,
} from 'lucide-react';
import { SITE_PROFILE } from '../data/siteData';
import type { NewsItem } from '../types/news';

export interface PaletteAction {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  theme: 'dark' | 'light';
  newsItems: NewsItem[];
  onClose: () => void;
  onToggleTheme: () => void;
  onTriggerMatrix: () => void;
  onRefreshNews: () => void;
  onRandomPick: () => void;
}

export function CommandPalette({
  open,
  theme,
  newsItems,
  onClose,
  onToggleTheme,
  onTriggerMatrix,
  onRefreshNews,
  onRandomPick,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const jump = (selector: string) => {
      const el = document.querySelector(selector);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const base: PaletteAction[] = [
      {
        id: 'random-drop',
        title: '🎲 随机抽一条奇闻盲盒',
        subtitle: 'RANDOM DROP // LIVE',
        keywords: 'random blindbox luck news 随机 盲盒 奇闻',
        icon: <Dices size={15} />,
        run: onRandomPick,
      },
      {
        id: 'refresh-news',
        title: '立即刷新实时新闻流',
        subtitle: 'EDGE API // BYPASS CACHE',
        keywords: 'refresh sync reload news 刷新 同步 新闻',
        icon: <RefreshCw size={15} />,
        run: onRefreshNews,
      },
      {
        id: 'go-radar',
        title: '跳转 · 实时趣味情报局',
        subtitle: 'SECTION 01 // RADAR',
        keywords: 'radar news feed 新闻 雷达 情报',
        icon: <Newspaper size={15} />,
        run: () => jump('#radar'),
      },
      {
        id: 'go-chronicle',
        title: '跳转 · 历史上的今天',
        subtitle: 'SECTION 02 // TODAY',
        keywords: 'history today wiki 历史 今天',
        icon: <History size={15} />,
        run: () => jump('#chronicle'),
      },
      {
        id: 'go-reflex',
        title: '启动 · Chrono Reflex 反应测试',
        subtitle: 'LAB-01 // REFLEX',
        keywords: 'reflex game speed ms test 反应 测试',
        icon: <Activity size={15} />,
        run: () => jump('#lab-reflex'),
      },
      {
        id: 'go-timer',
        title: '启动 · Pulse Timer 脉冲计时器',
        subtitle: 'LAB-02 // FOCUS',
        keywords: 'timer pomodoro focus 番茄钟 计时器',
        icon: <Timer size={15} />,
        run: () => jump('#lab-timer'),
      },
      {
        id: 'go-terminal',
        title: '跳转 · Mini Terminal 控制台',
        subtitle: 'LAB-03 // CONSOLE',
        keywords: 'terminal console cli 终端',
        icon: <TerminalSquare size={15} />,
        run: () => jump('#lab-terminal'),
      },
      {
        id: 'go-top',
        title: '返回顶部 · Live Clock',
        subtitle: 'SECTION 00 // HERO',
        keywords: 'top home clock 首页 顶部 时钟',
        icon: <Clock size={15} />,
        run: () => jump('#top'),
      },
      {
        id: 'toggle-theme',
        title: theme === 'dark' ? '切换浅色模式 (Light Mode)' : '切换暗夜模式 (Dark Mode)',
        subtitle: 'SYSTEM // THEME',
        keywords: 'theme dark light 主题 深色 浅色',
        icon: theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />,
        run: onToggleTheme,
      },
      {
        id: 'trigger-matrix',
        title: '触发彩蛋 · Volt Rain 代码雨',
        subtitle: 'EASTER EGG // MATRIX',
        keywords: 'matrix rain egg 彩蛋 代码雨',
        icon: <Sparkles size={15} />,
        run: onTriggerMatrix,
      },
      {
        id: 'open-github',
        title: '打开 GitHub 源码仓库',
        subtitle: 'EXTERNAL // GITHUB',
        keywords: 'github repo source 仓库 源码',
        icon: <ExternalLink size={15} />,
        run: () => window.open(SITE_PROFILE.repoUrl, '_blank', 'noreferrer'),
      },
    ];

    const newsEntries: PaletteAction[] = newsItems.slice(0, 18).map((item) => ({
      id: `news-${item.id}`,
      title: item.title,
      subtitle: `${item.category} // ${item.source}`,
      keywords: `${item.title} ${item.source} ${item.category}`,
      icon: <ExternalLink size={14} />,
      run: () => window.open(item.url, '_blank', 'noreferrer'),
    }));

    return [...base, ...newsEntries];
  }, [theme, newsItems, onToggleTheme, onTriggerMatrix, onRefreshNews, onRandomPick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 14);
    return actions
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.keywords.toLowerCase().includes(q),
      )
      .slice(0, 16);
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        filtered[selectedIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selectedIdx, onClose]);

  if (!open) return null;

  return (
    <div className="palette-backdrop" onClick={onClose} role="presentation">
      <div
        className="palette-dialog chamfer-sm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
      >
        <div className="palette-input-wrap">
          <Search size={16} style={{ color: 'var(--muted)' }} />
          <input
            ref={inputRef}
            type="text"
            className="palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索指令或实时新闻标题... (如 space, matrix, 盲盒)"
          />
          <kbd className="kbd">ESC</kbd>
        </div>

        <div className="palette-list">
          {filtered.length === 0 ? (
            <div style={{ padding: '20px 14px', color: 'var(--muted)', fontSize: 12 }} className="mono">
              NO MATCHING COMMANDS OR STORIES
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`palette-item ${idx === selectedIdx ? 'selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => {
                  item.run();
                  onClose();
                }}
              >
                <span className="palette-item-left">
                  <span style={{ color: 'var(--accent-text)', display: 'inline-flex', flexShrink: 0 }}>
                    {item.icon}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <div className="palette-item-title truncate">{item.title}</div>
                    <div className="palette-item-sub">{item.subtitle}</div>
                  </span>
                </span>
                <kbd className="kbd">↵</kbd>
              </button>
            ))
          )}
        </div>

        <div className="palette-foot">
          <span>↑↓ NAVIGATE · ↵ OPEN</span>
          <span>{newsItems.length} LIVE STORIES INDEXED</span>
        </div>
      </div>
    </div>
  );
}

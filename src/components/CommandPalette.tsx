import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Clock,
  Copy,
  ExternalLink,
  Moon,
  Search,
  Sparkles,
  Sun,
  TerminalSquare,
  Timer,
} from 'lucide-react';
import { SITE_PROFILE } from '../data/siteData';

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
  onClose: () => void;
  onToggleTheme: () => void;
  onTriggerMatrix: () => void;
}

export function CommandPalette({
  open,
  theme,
  onClose,
  onToggleTheme,
  onTriggerMatrix,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const jump = (selector: string) => {
      const el = document.querySelector(selector);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return [
      {
        id: 'go-top',
        title: '返回顶部 · Live Clock',
        subtitle: 'SECTION 00 // HERO',
        keywords: 'top home hero clock 首页 顶部 时钟',
        icon: <Clock size={15} />,
        run: () => jump('#top'),
      },
      {
        id: 'go-timeline',
        title: '跳转 · 游标编年史',
        subtitle: 'SECTION 01 // TIMELINE',
        keywords: 'timeline chronicle log 时间轴 编年史',
        icon: <Activity size={15} />,
        run: () => jump('#timeline'),
      },
      {
        id: 'go-reflex',
        title: '启动 · Chrono Reflex 反应测试',
        subtitle: 'LAB-01 // REFLEX',
        keywords: 'reflex game speed ms test 反应 测试 游戏',
        icon: <Activity size={15} />,
        run: () => jump('#lab-reflex'),
      },
      {
        id: 'go-timer',
        title: '启动 · Pulse Timer 脉冲计时器',
        subtitle: 'LAB-02 // FOCUS',
        keywords: 'timer pomodoro focus countdown 番茄钟 计时器',
        icon: <Timer size={15} />,
        run: () => jump('#lab-timer'),
      },
      {
        id: 'go-terminal',
        title: '跳转 · Mini Terminal 控制台',
        subtitle: 'LAB-03 // CONSOLE',
        keywords: 'terminal console cli 终端 控制台',
        icon: <TerminalSquare size={15} />,
        run: () => jump('#lab-terminal'),
      },
      {
        id: 'go-now',
        title: '跳转 · 此刻状态 Now',
        subtitle: 'SECTION 03 // BENTO',
        keywords: 'now stack connect 此刻 状态 技术栈',
        icon: <Clock size={15} />,
        run: () => jump('#now'),
      },
      {
        id: 'toggle-theme',
        title: theme === 'dark' ? '切换浅色模式 (Light Mode)' : '切换暗夜模式 (Dark Mode)',
        subtitle: 'SYSTEM // THEME',
        keywords: 'theme dark light mode 主题 深色 浅色 暗夜',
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
        id: 'copy-domain',
        title: '复制域名 · https://chronisil.fun',
        subtitle: 'CLIPBOARD',
        keywords: 'copy url domain link 复制 域名',
        icon: <Copy size={15} />,
        run: () => {
          navigator.clipboard?.writeText('https://chronisil.fun').catch(() => {});
        },
      },
      {
        id: 'open-github',
        title: '打开 GitHub 仓库',
        subtitle: 'EXTERNAL // GITHUB',
        keywords: 'github repo source code 仓库 源码',
        icon: <ExternalLink size={15} />,
        run: () => window.open(SITE_PROFILE.repoUrl, '_blank', 'noreferrer'),
      },
    ];
  }, [theme, onToggleTheme, onTriggerMatrix]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q),
    );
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
            placeholder="输入指令或关键词... (如 matrix, theme, lab)"
          />
          <kbd className="kbd">ESC</kbd>
        </div>

        <div className="palette-list">
          {filtered.length === 0 ? (
            <div style={{ padding: '20px 14px', color: 'var(--muted)', fontSize: 12 }} className="mono">
              NO MATCHING COMMANDS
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
                  <span style={{ color: 'var(--accent-text)', display: 'inline-flex' }}>
                    {item.icon}
                  </span>
                  <span>
                    <div className="palette-item-title">{item.title}</div>
                    <div className="palette-item-sub">{item.subtitle}</div>
                  </span>
                </span>
                <kbd className="kbd">↵</kbd>
              </button>
            ))
          )}
        </div>

        <div className="palette-foot">
          <span>↑↓ NAVIGATE · ↵ EXECUTE</span>
          <span>CHRONISIL CMD</span>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { SITE_PROFILE } from '../../data/siteData';
import type { HistoryItem, NewsItem } from '../../types/news';

type LineKind = 'cmd' | 'sys' | 'ok' | 'err';

interface TermLine {
  id: number;
  kind: LineKind;
  text: string;
}

const QUICK_COMMANDS = ['news', 'today', 'random', 'matrix', 'theme', 'reflex', 'time', 'clear'];

interface MiniTerminalProps {
  theme: 'dark' | 'light';
  bestReflexMs: number | null;
  newsItems: NewsItem[];
  historyItems: HistoryItem[];
  onToggleTheme: () => void;
  onTriggerMatrix: () => void;
  onRandomPick: () => void;
}

export function MiniTerminal({
  theme,
  bestReflexMs,
  newsItems,
  historyItems,
  onToggleTheme,
  onTriggerMatrix,
  onRandomPick,
}: MiniTerminalProps) {
  const nextId = useRef(3);
  const outputRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [lines, setLines] = useState<TermLine[]>([
    { id: 1, kind: 'sys', text: 'CHRONISIL.OS v2.0 // LIVE NEWS CONSOLE' },
    { id: 2, kind: 'sys', text: '输入 "news" 读最新头条，"today" 看历史上的今天，"random" 抽奇闻盲盒。' },
  ]);

  const append = (entries: Array<{ kind: LineKind; text: string }>) => {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({
        id: nextId.current++,
        kind: entry.kind,
        text: entry.text,
      })),
    ]);
  };

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    setHistory((prev) => [cmd, ...prev].slice(0, 20));
    setHistIdx(-1);

    if (cmd === 'clear') {
      setLines([{ id: nextId.current++, kind: 'sys', text: 'CONSOLE CLEARED.' }]);
      return;
    }

    append([{ kind: 'cmd', text: `visitor@chronisil:~$ ${cmd}` }]);

    switch (cmd) {
      case 'help':
        append([
          {
            kind: 'sys',
            text: [
              'AVAILABLE COMMANDS:',
              '  news     — 打印前 5 条实时情报头条',
              '  today    — 查看 3 条「历史上的今天」事件',
              '  random   — 随机抽取一条新闻 / 历史盲盒',
              '  time     — 读取当前高精度本地时间',
              '  status   — 边缘节点与源数量状态',
              '  reflex   — 查看个人最佳反应速度',
              '  theme    — 一键切换 Dark / Light 模式',
              '  matrix   — 触发酸橙伏特代码雨彩蛋',
              '  clear    — 清空终端输出',
            ].join('\n'),
          },
        ]);
        break;
      case 'news':
        if (newsItems.length === 0) {
          append([{ kind: 'sys', text: '情报流正在同步中，请稍后再试。' }]);
        } else {
          append([
            {
              kind: 'ok',
              text: newsItems
                .slice(0, 5)
                .map((n, i) => `[0${i + 1}] (${n.source}) ${n.title}`)
                .join('\n'),
            },
          ]);
        }
        break;
      case 'today':
        if (historyItems.length === 0) {
          append([{ kind: 'sys', text: '历史事件仍在拉取中。' }]);
        } else {
          append([
            {
              kind: 'ok',
              text: historyItems
                .slice(0, 3)
                .map((h) => `[${h.year}] ${h.text}`)
                .join('\n'),
            },
          ]);
        }
        break;
      case 'random':
        append([{ kind: 'ok', text: 'OPENING RANDOM DROP SPOTLIGHT...' }]);
        onRandomPick();
        break;
      case 'whoami':
        append([
          {
            kind: 'ok',
            text: `${SITE_PROFILE.handle} // ${SITE_PROFILE.headlineZh}\nRepo: ${SITE_PROFILE.repoUrl}`,
          },
        ]);
        break;
      case 'time':
        append([
          {
            kind: 'ok',
            text: `LOCAL: ${new Date().toLocaleString('zh-CN', { hour12: false })}\nISO  : ${new Date().toISOString()}`,
          },
        ]);
        break;
      case 'status':
        append([
          {
            kind: 'ok',
            text: `DOMAIN  : ${SITE_PROFILE.brand}\nHOST    : Cloudflare Workers + /api/news\nSTORIES : ${newsItems.length} live / ${historyItems.length} history\nTHEME   : ${theme.toUpperCase()}`,
          },
        ]);
        break;
      case 'reflex':
        append([
          {
            kind: bestReflexMs !== null ? 'ok' : 'sys',
            text:
              bestReflexMs !== null
                ? `PERSONAL BEST: ${bestReflexMs} ms`
                : '尚未记录成绩 — 去上方 LAB-01 玩一局！',
          },
        ]);
        break;
      case 'theme':
        onToggleTheme();
        append([
          {
            kind: 'ok',
            text: `THEME SWITCHED -> ${theme === 'dark' ? 'LIGHT' : 'DARK'}`,
          },
        ]);
        break;
      case 'matrix':
        append([{ kind: 'ok', text: 'INITIATING VOLT RAIN SEQUENCE (4.0s)...' }]);
        onTriggerMatrix();
        break;
      default:
        append([
          {
            kind: 'err',
            text: `command not found: "${cmd}". 输入 "help" 查看指令列表。`,
          },
        ]);
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div id="lab-terminal" className="lab-card full">
      <div className="lab-card-head">
        <div className="lab-title-group">
          <span className="lab-code">LAB-03</span>
          <h3 className="lab-title">Mini Terminal // 情报控制台</h3>
        </div>
        <span className="lab-meta">TRY: news / today / random / matrix</span>
      </div>

      <div className="terminal-shell">
        <div ref={outputRef} className="terminal-output" role="log" aria-live="polite">
          {lines.map((line) => (
            <div key={line.id} className={`term-line ${line.kind}`}>
              {line.text}
            </div>
          ))}
        </div>

        <form className="terminal-input-row" onSubmit={handleSubmit}>
          <span className="terminal-prompt">visitor@chronisil:~$</span>
          <input
            type="text"
            className="terminal-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入 news / today / random / matrix..."
            autoComplete="off"
            spellCheck={false}
            aria-label="Terminal command input"
          />
        </form>
      </div>

      <div className="quick-cmds" aria-label="Quick terminal commands">
        {QUICK_COMMANDS.map((cmd) => (
          <button key={cmd} type="button" className="chip-cmd" onClick={() => runCommand(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { NOW_ITEMS, SITE_PROFILE } from '../../data/siteData';

type LineKind = 'cmd' | 'sys' | 'ok' | 'err';

interface TermLine {
  id: number;
  kind: LineKind;
  text: string;
}

const QUICK_COMMANDS = ['help', 'whoami', 'time', 'status', 'now', 'reflex', 'theme', 'matrix', 'clear'];

interface MiniTerminalProps {
  theme: 'dark' | 'light';
  bestReflexMs: number | null;
  onToggleTheme: () => void;
  onTriggerMatrix: () => void;
}

export function MiniTerminal({
  theme,
  bestReflexMs,
  onToggleTheme,
  onTriggerMatrix,
}: MiniTerminalProps) {
  const nextId = useRef(3);
  const outputRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [lines, setLines] = useState<TermLine[]>([
    { id: 1, kind: 'sys', text: 'CHRONISIL.OS v1.0 // TITANIUM VOLT CONSOLE' },
    { id: 2, kind: 'sys', text: '输入 "help" 查看可用指令，或直接点击下方快捷芯片。' },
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
              '  whoami   — 站点主人与定位信息',
              '  time     — 读取当前高精度本地时间',
              '  status   — 边缘部署与主题状态',
              '  now      — 当前正在关注的事情',
              '  reflex   — 查看个人最佳反应速度',
              '  theme    — 一键切换 Dark / Light 模式',
              '  matrix   — 触发酸橙伏特代码雨彩蛋',
              '  clear    — 清空终端输出',
            ].join('\n'),
          },
        ]);
        break;
      case 'whoami':
        append([
          {
            kind: 'ok',
            text: `${SITE_PROFILE.handle} // ${SITE_PROFILE.role}\n${SITE_PROFILE.headlineZh}\nGitHub: ${SITE_PROFILE.githubUrl}`,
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
            text: `DOMAIN : ${SITE_PROFILE.brand}\nHOST   : Cloudflare Workers (Static Assets)\nTHEME  : ${theme.toUpperCase()}\nSTATUS : ALL SYSTEMS OPERATIONAL`,
          },
        ]);
        break;
      case 'now':
        append([
          {
            kind: 'sys',
            text: NOW_ITEMS.map((i) => `[${i.status}] ${i.label}: ${i.title}`).join('\n'),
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
          <h3 className="lab-title">Mini Terminal // 交互控制台</h3>
        </div>
        <span className="lab-meta">TRY: matrix / theme / whoami</span>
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
            placeholder="输入指令并按回车..."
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

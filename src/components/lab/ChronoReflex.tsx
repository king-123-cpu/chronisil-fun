import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

type ReflexPhase = 'idle' | 'waiting' | 'ready' | 'too_early' | 'result';

const HISTORY_KEY = 'chronisil-reflex-history';

function getTier(ms: number) {
  if (ms < 165) return 'SUPERHUMAN';
  if (ms < 205) return 'F1 TELEMETRY';
  if (ms < 250) return 'RAZOR SHARP';
  if (ms < 320) return 'SOLID';
  return 'WARMING UP';
}

function loadHistory(): number[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is number => typeof n === 'number' && Number.isFinite(n)).slice(0, 5);
  } catch {
    return [];
  }
}

interface ChronoReflexProps {
  bestMs: number | null;
  onNewBest: (ms: number) => void;
}

export function ChronoReflex({ bestMs, onNewBest }: ChronoReflexProps) {
  const [phase, setPhase] = useState<ReflexPhase>('idle');
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>(loadHistory);
  const timerRef = useRef<number | null>(null);
  const readyAtRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const startRound = useCallback(() => {
    clearTimer();
    setPhase('waiting');
    const delay = 1400 + Math.floor(Math.random() * 2400);
    timerRef.current = window.setTimeout(() => {
      readyAtRef.current = performance.now();
      setPhase('ready');
      timerRef.current = null;
    }, delay);
  }, [clearTimer]);

  const handleAction = useCallback(() => {
    if (phase === 'idle' || phase === 'too_early' || phase === 'result') {
      startRound();
      return;
    }
    if (phase === 'waiting') {
      clearTimer();
      setPhase('too_early');
      return;
    }
    if (phase === 'ready') {
      const elapsed = Math.max(1, Math.round(performance.now() - readyAtRef.current));
      setLastMs(elapsed);
      setPhase('result');
      setHistory((prev) => {
        const next = [elapsed, ...prev].slice(0, 5);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      if (bestMs === null || elapsed < bestMs) {
        onNewBest(elapsed);
      }
    }
  }, [phase, startRound, clearTimer, bestMs, onNewBest]);

  const resetHistory = () => {
    clearTimer();
    setPhase('idle');
    setLastMs(null);
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const maxBar = Math.max(320, ...history);

  return (
    <div id="lab-reflex" className="lab-card">
      <div className="lab-card-head">
        <div className="lab-title-group">
          <span className="lab-code">LAB-01</span>
          <h3 className="lab-title">Chrono Reflex // 毫秒反应测试</h3>
        </div>
        <div className="lab-meta tabular">
          PB: <strong style={{ color: 'var(--accent-text)' }}>{bestMs !== null ? `${bestMs}ms` : '--'}</strong>
        </div>
      </div>

      <button
        type="button"
        className={`reflex-arena ${phase}`}
        onClick={handleAction}
        onKeyDown={(e) => {
          if (e.code === 'Space') {
            e.preventDefault();
            handleAction();
          }
        }}
        aria-live="polite"
      >
        {phase === 'idle' && (
          <>
            <span className="reflex-readout">START</span>
            <span className="reflex-hint">CLICK OR PRESS SPACE · 等待亮绿瞬间点击</span>
          </>
        )}
        {phase === 'waiting' && (
          <>
            <span className="reflex-readout">WAIT...</span>
            <span className="reflex-hint">HOLD STILL · 切勿提前抢跑</span>
          </>
        )}
        {phase === 'ready' && (
          <>
            <span className="reflex-readout">CLICK NOW</span>
            <span className="reflex-hint">STRIKE!</span>
          </>
        )}
        {phase === 'too_early' && (
          <>
            <span className="reflex-readout" style={{ color: 'var(--danger)' }}>
              FALSE START
            </span>
            <span className="reflex-hint">抢跑了 · 点击重新测试</span>
          </>
        )}
        {phase === 'result' && lastMs !== null && (
          <>
            <span className="reflex-readout tabular">{lastMs} ms</span>
            <span className="reflex-tier">{getTier(lastMs)}</span>
            <span className="reflex-hint">CLICK TO RETEST</span>
          </>
        )}
      </button>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span className="lab-meta">LAST 5 RUNS (ms)</span>
        {history.length > 0 && (
          <button type="button" className="chip-cmd" onClick={resetHistory} title="清空本次历史">
            <RotateCcw size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            CLEAR
          </button>
        )}
      </div>

      <div className="reflex-bars" aria-label="Recent reflex results">
        {history.length === 0 ? (
          <span className="lab-meta">暂无记录 — 完成一次测试后显示遥测柱状图</span>
        ) : (
          history.map((val, idx) => (
            <div key={`${idx}-${val}`} className="reflex-bar-slot">
              <div
                className="reflex-bar"
                style={{ height: `${Math.max(12, Math.round((val / maxBar) * 100))}%` }}
                title={`${val} ms`}
              />
              <span className="reflex-bar-label tabular">{val}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

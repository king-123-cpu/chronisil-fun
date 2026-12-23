import { useCallback, useEffect, useRef, useState } from 'react';
import { Dices, RefreshCw, TerminalSquare, Zap } from 'lucide-react';
import { SITE_PROFILE } from '../data/siteData';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+=_';

function pad(n: number, len = 2) {
  return String(n).padStart(len, '0');
}

function formatClock(date: Date) {
  return {
    main: `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`,
    ms: `.${pad(date.getMilliseconds(), 3)}`,
    dateStr: `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`,
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
  };
}

function getDayProgress(date: Date) {
  const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.min(100, Math.max(0, ((date.getTime() - startOfDay) / 86_400_000) * 100));
}

function useTextScramble(target: string) {
  const [output, setOutput] = useState(target);
  const rafRef = useRef<number | null>(null);

  const trigger = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const duration = 560;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(progress * target.length);
      let next = '';
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (ch === ' ' || i < revealed) {
          next += ch;
        } else {
          next += SCRAMBLE_CHARS[(Math.floor(now / 26) + i * 7) % SCRAMBLE_CHARS.length];
        }
      }
      setOutput(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setOutput(target);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [target]);

  useEffect(() => {
    trigger();
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [trigger]);

  return { output, trigger };
}

interface HeroProps {
  bestReflexMs: number | null;
  onlineSourceCount: number;
  totalSourceCount: number;
  totalStories: number;
  historyCount: number;
  refreshing: boolean;
  onRefresh: () => void;
  onRandomPick: () => void;
  onJumpToLab: () => void;
}

export function Hero({
  bestReflexMs,
  onlineSourceCount,
  totalSourceCount,
  totalStories,
  historyCount,
  refreshing,
  onRefresh,
  onRandomPick,
  onJumpToLab,
}: HeroProps) {
  const [now, setNow] = useState(() => new Date());
  const { output: scrambledHeadline, trigger: triggerScramble } = useTextScramble(
    SITE_PROFILE.headlineEn,
  );

  useEffect(() => {
    let rafId = 0;
    const loop = () => {
      setNow(new Date());
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const clock = formatClock(now);
  const dayPct = getDayProgress(now);

  return (
    <section id="top" className="hero-section hero-compact">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-panel chamfer">
            <div className="hero-top-row">
              <span className="role-chip">
                <Zap size={12} />
                LIVE SIGNAL // {SITE_PROFILE.brand}
              </span>
              <span className="hero-date tabular">
                {clock.dateStr} · {clock.weekday} · UTC+8
              </span>
            </div>

            <div className="hero-clock-wrap hero-clock-compact">
              <div className="hero-clock tabular" aria-label="Live local time with milliseconds">
                <span className="clock-main">{clock.main}</span>
                <span className="clock-ms">{clock.ms}</span>
              </div>
              <div className="day-progress">
                <span>DAY CYCLE</span>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ width: `${dayPct.toFixed(2)}%` }} />
                </div>
                <span className="tabular">{dayPct.toFixed(2)}%</span>
              </div>
            </div>

            <h1
              className="hero-headline hero-headline-compact"
              onMouseEnter={triggerScramble}
              onClick={triggerScramble}
              title="悬停或点击重新解码"
            >
              {scrambledHeadline}
            </h1>
            <p className="hero-bio hero-bio-compact">{SITE_PROFILE.bio}</p>
          </div>

          <aside className="hero-dispatch chamfer-sm" aria-label="Signal dispatch console">
            <div className="dispatch-head">
              <span>SIGNAL DISPATCH</span>
              <span className="dispatch-live">
                <span className="telemetry-dot" />
                LIVE
              </span>
            </div>

            <div className="dispatch-stats tabular">
              <div className="dispatch-stat">
                <span className="dispatch-label">FEEDS ONLINE</span>
                <span className="dispatch-val">
                  {totalSourceCount > 0 ? `${onlineSourceCount} / ${totalSourceCount}` : '-- / 8'}
                </span>
              </div>
              <div className="dispatch-stat">
                <span className="dispatch-label">LIVE STORIES</span>
                <span className="dispatch-val accent">{totalStories || '--'}</span>
              </div>
              <div className="dispatch-stat">
                <span className="dispatch-label">ON THIS DAY</span>
                <span className="dispatch-val">{historyCount || '--'}</span>
              </div>
              <div className="dispatch-stat">
                <span className="dispatch-label">BEST REFLEX</span>
                <span className="dispatch-val">
                  {bestReflexMs !== null ? `${bestReflexMs} ms` : '--'}
                </span>
              </div>
            </div>

            <div className="dispatch-actions">
              <button type="button" className="btn btn-volt chamfer-sm" onClick={onRandomPick}>
                <Dices size={15} />
                随机奇闻
              </button>
              <div className="dispatch-sub-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={onRefresh}
                  disabled={refreshing}
                >
                  <RefreshCw size={13} className={refreshing ? 'spin' : ''} />
                  {refreshing ? 'SYNCING' : 'SYNC NOW'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={onJumpToLab}>
                  <TerminalSquare size={13} />
                  LAB
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

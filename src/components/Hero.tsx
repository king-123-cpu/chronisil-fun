import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Command, Radio, TerminalSquare, Zap } from 'lucide-react';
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
  const elapsed = date.getTime() - startOfDay;
  return Math.min(100, Math.max(0, (elapsed / 86_400_000) * 100));
}

function getUptimeString(nowMs: number, launchEpochIso: string) {
  const launchMs = Date.parse(launchEpochIso);
  const diffSec = Math.max(0, Math.floor((nowMs - launchMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return `${days}D ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

function useTextScramble(target: string) {
  const [output, setOutput] = useState(target);
  const rafRef = useRef<number | null>(null);

  const trigger = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const duration = 640;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(progress * target.length);
      let next = '';
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (ch === ' ' || ch === '&' || ch === '·' || i < revealed) {
          next += ch;
        } else {
          next += SCRAMBLE_CHARS[(Math.floor(now / 28) + i * 7) % SCRAMBLE_CHARS.length];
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
  onOpenPalette: () => void;
  onJumpToLab: () => void;
}

export function Hero({ bestReflexMs, onOpenPalette, onJumpToLab }: HeroProps) {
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
  const uptime = getUptimeString(now.getTime(), SITE_PROFILE.launchEpoch);

  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="telemetry-bar" role="status" aria-live="off">
          <div className="telemetry-group">
            <span className="telemetry-item">
              <span className="telemetry-dot" />
              ONLINE // {SITE_PROFILE.brand}
            </span>
            <span className="telemetry-item">
              <Radio size={12} />
              {SITE_PROFILE.location}
            </span>
          </div>
          <div className="telemetry-group tabular">
            <span className="telemetry-item">
              <span className="telemetry-dot volt" />
              UPTIME {uptime}
            </span>
            <span className="telemetry-item">EDGE // CF-WORKERS</span>
          </div>
        </div>

        <div className="hero-panel chamfer">
          <div className="hero-top-row">
            <span className="role-chip">
              <Zap size={12} />
              {SITE_PROFILE.handle} // {SITE_PROFILE.role}
            </span>
            <span className="hero-date tabular">
              {clock.dateStr} · {clock.weekday}
            </span>
          </div>

          <div className="hero-clock-wrap">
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
            className="hero-headline"
            onMouseEnter={triggerScramble}
            onClick={triggerScramble}
            title="悬停或点击重新解码"
          >
            {scrambledHeadline}{' '}
            <span
              className="scramble-hint mono"
              style={{ fontSize: '0.45em', color: 'var(--muted)', verticalAlign: 'middle' }}
            >
              [REDECODE]
            </span>
          </h1>
          <div className="hero-subline">
            <span>{SITE_PROFILE.headlineZh}</span>
          </div>
          <p className="hero-bio">{SITE_PROFILE.bio}</p>

          <div className="hero-cta-row">
            <button type="button" className="btn btn-volt chamfer-sm" onClick={onJumpToLab}>
              <TerminalSquare size={15} />
              ENTER LAB
            </button>
            <a href="#timeline" className="btn btn-ghost">
              TIMELINE
              <ArrowDownRight size={15} />
            </a>
            <button type="button" className="btn btn-ghost" onClick={onOpenPalette}>
              <Command size={14} />
              COMMAND PALETTE [⌘K]
            </button>
          </div>
        </div>

        <div className="hero-metrics tabular">
          <div className="metric-cell">
            <div className="metric-label">
              <span>01 // SYSTEM</span>
              <span>SYNC</span>
            </div>
            <div className="metric-value">VOLT v1.0</div>
            <div className="metric-sub">TITANIUM CARBON BUILD</div>
          </div>

          <div className="metric-cell">
            <div className="metric-label">
              <span>02 // UPTIME</span>
              <span>LIVE</span>
            </div>
            <div className="metric-value">{uptime}</div>
            <div className="metric-sub">SINCE 2026.12.23</div>
          </div>

          <div className="metric-cell">
            <div className="metric-label">
              <span>03 // BEST REFLEX</span>
              <span>PB</span>
            </div>
            <div className="metric-value accent">
              {bestReflexMs !== null ? `${bestReflexMs} ms` : '-- ms'}
            </div>
            <div className="metric-sub">
              {bestReflexMs !== null ? 'LOCAL PERSONAL BEST' : 'PLAY LAB TO BENCHMARK'}
            </div>
          </div>

          <div className="metric-cell">
            <div className="metric-label">
              <span>04 // DAY CYCLE</span>
              <span>UTC+8</span>
            </div>
            <div className="metric-value">{dayPct.toFixed(1)}%</div>
            <div className="metric-sub">{clock.dateStr} TELEMETRY</div>
          </div>
        </div>
      </div>
    </section>
  );
}

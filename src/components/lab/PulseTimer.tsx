import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

const PRESETS = [
  { label: '01M', seconds: 60 },
  { label: '05M', seconds: 300 },
  { label: '15M', seconds: 900 },
  { label: '25M', seconds: 1500 },
];

const SEGMENT_COUNT = 24;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function playBeep(kind: 'click' | 'finish') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'click') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
      osc.start();
      osc.stop(ctx.currentTime + 0.42);
    }
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // audio unavailable or blocked
  }
}

export function PulseTimer() {
  const [totalSec, setTotalSec] = useState(1500);
  const [remainingSec, setRemainingSec] = useState(1500);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const endAtRef = useRef<number>(0);

  const selectPreset = (seconds: number) => {
    setRunning(false);
    setFinished(false);
    setTotalSec(seconds);
    setRemainingSec(seconds);
    if (soundOn) playBeep('click');
  };

  const toggleRun = useCallback(() => {
    if (finished) {
      setRemainingSec(totalSec);
      setFinished(false);
      endAtRef.current = Date.now() + totalSec * 1000;
      setRunning(true);
      if (soundOn) playBeep('click');
      return;
    }
    if (!running) {
      endAtRef.current = Date.now() + remainingSec * 1000;
      setRunning(true);
      if (soundOn) playBeep('click');
    } else {
      setRunning(false);
      if (soundOn) playBeep('click');
    }
  }, [finished, running, remainingSec, totalSec, soundOn]);

  const reset = () => {
    setRunning(false);
    setFinished(false);
    setRemainingSec(totalSec);
    if (soundOn) playBeep('click');
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        setRunning(false);
        setFinished(true);
        if (soundOn) playBeep('finish');
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [running, soundOn]);

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const ratio = totalSec > 0 ? (totalSec - remainingSec) / totalSec : 0;
  const filledSegments = Math.round(ratio * SEGMENT_COUNT);
  const statusText = finished ? 'COMPLETE' : running ? 'RUNNING' : 'STANDBY';

  return (
    <div id="lab-timer" className="lab-card">
      <div className="lab-card-head">
        <div className="lab-title-group">
          <span className="lab-code">LAB-02</span>
          <h3 className="lab-title">Pulse Timer // 脉冲专注计时</h3>
        </div>
        <button
          type="button"
          className="chip-cmd"
          onClick={() => setSoundOn((s) => !s)}
          aria-label={soundOn ? 'Mute timer chime' : 'Unmute timer chime'}
          title={soundOn ? '静音' : '开启提示音'}
        >
          {soundOn ? <Volume2 size={12} /> : <VolumeX size={12} />}
        </button>
      </div>

      <div className="preset-row">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`preset-btn ${totalSec === p.seconds ? 'active' : ''}`}
            onClick={() => selectPreset(p.seconds)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="timer-display tabular">
        <span>
          {pad(mins)}:{pad(secs)}
        </span>
        <span className="timer-status-text">{statusText}</span>
      </div>

      <div className="segment-bar" aria-label={`Progress ${Math.round(ratio * 100)}%`}>
        {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
          <span key={i} className={`segment ${i < filledSegments ? 'filled' : ''}`} />
        ))}
      </div>

      <div className="timer-controls">
        <div className="timer-btn-group">
          <button type="button" className="btn btn-volt btn-sm chamfer-sm" onClick={toggleRun}>
            {running ? <Pause size={13} /> : <Play size={13} />}
            {running ? 'PAUSE' : finished ? 'RESTART' : 'START'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
            <RotateCcw size={13} />
            RESET
          </button>
        </div>
        <span className="lab-meta tabular">{Math.round(ratio * 100)}% ELAPSED</span>
      </div>
    </div>
  );
}

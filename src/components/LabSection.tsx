import { ChronoReflex } from './lab/ChronoReflex';
import { MiniTerminal } from './lab/MiniTerminal';
import { PulseTimer } from './lab/PulseTimer';

interface LabSectionProps {
  theme: 'dark' | 'light';
  bestReflexMs: number | null;
  onNewBestReflex: (ms: number) => void;
  onToggleTheme: () => void;
  onTriggerMatrix: () => void;
}

export function LabSection({
  theme,
  bestReflexMs,
  onNewBestReflex,
  onToggleTheme,
  onTriggerMatrix,
}: LabSectionProps) {
  return (
    <section id="lab" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">02 // LAB (.FUN)</div>
            <h2 className="section-title">时间游乐场</h2>
            <p className="section-desc">零延迟本地互动小工具 — 测反应、控节奏、敲指令触发彩蛋。</p>
          </div>
          <div className="lab-meta mono">3 MODULES // LOCAL RUN</div>
        </div>

        <div className="lab-grid">
          <ChronoReflex bestMs={bestReflexMs} onNewBest={onNewBestReflex} />
          <PulseTimer />
          <MiniTerminal
            theme={theme}
            bestReflexMs={bestReflexMs}
            onToggleTheme={onToggleTheme}
            onTriggerMatrix={onTriggerMatrix}
          />
        </div>
      </div>
    </section>
  );
}

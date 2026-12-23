import type { HistoryItem, NewsItem } from '../types/news';
import { ChronoReflex } from './lab/ChronoReflex';
import { MiniTerminal } from './lab/MiniTerminal';
import { PulseTimer } from './lab/PulseTimer';

interface LabSectionProps {
  theme: 'dark' | 'light';
  bestReflexMs: number | null;
  newsItems: NewsItem[];
  historyItems: HistoryItem[];
  onNewBestReflex: (ms: number) => void;
  onToggleTheme: () => void;
  onTriggerMatrix: () => void;
  onRandomPick: () => void;
}

export function LabSection({
  theme,
  bestReflexMs,
  newsItems,
  historyItems,
  onNewBestReflex,
  onToggleTheme,
  onTriggerMatrix,
  onRandomPick,
}: LabSectionProps) {
  return (
    <section id="lab" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">03 // LAB (.FUN)</div>
            <h2 className="section-title">时间游乐场</h2>
            <p className="section-desc">
              边看奇闻边玩 — 测毫秒反应、控专注节奏、在终端里敲指令抽盲盒或触发彩蛋。
            </p>
          </div>
          <div className="lab-meta mono">3 MODULES // LOCAL RUN</div>
        </div>

        <div className="lab-grid">
          <ChronoReflex bestMs={bestReflexMs} onNewBest={onNewBestReflex} />
          <PulseTimer />
          <MiniTerminal
            theme={theme}
            bestReflexMs={bestReflexMs}
            newsItems={newsItems}
            historyItems={historyItems}
            onToggleTheme={onToggleTheme}
            onTriggerMatrix={onTriggerMatrix}
            onRandomPick={onRandomPick}
          />
        </div>
      </div>
    </section>
  );
}

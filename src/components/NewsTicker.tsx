import { ArrowUpRight, Radio } from 'lucide-react';
import type { NewsItem } from '../types/news';

interface NewsTickerProps {
  items: NewsItem[];
}

export function NewsTicker({ items }: NewsTickerProps) {
  const wireItems = items.slice(0, 10);
  if (wireItems.length === 0) return null;

  // Duplicate list for seamless CSS marquee loop
  const looped = [...wireItems, ...wireItems];

  return (
    <div className="news-ticker" aria-label="Live news ticker">
      <div className="ticker-badge">
        <Radio size={12} />
        <span>LIVE WIRE</span>
      </div>
      <div className="ticker-viewport">
        <div className="ticker-track">
          {looped.map((item, idx) => (
            <a
              key={`${item.id}-${idx}`}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="ticker-item"
            >
              <span className={`ticker-cat ${item.category}`}>{item.category}</span>
              <span className="ticker-title">{item.title}</span>
              <span className="ticker-source">{item.source}</span>
              <ArrowUpRight size={11} className="ticker-arrow" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

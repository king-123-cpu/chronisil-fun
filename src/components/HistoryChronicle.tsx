import { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { HistoryItem } from '../types/news';

interface HistoryChronicleProps {
  dateLabel: string;
  items: HistoryItem[];
  loading: boolean;
}

export function HistoryChronicle({ dateLabel, items, loading }: HistoryChronicleProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, 5);

  return (
    <section id="chronicle" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">02 // TODAY IN CHRONICLE</div>
            <h2 className="section-title">{dateLabel} · 历史上的今天</h2>
            <p className="section-desc">
              每天自动同步维基百科精选历史节点 — 看看过去的今天发生过什么神奇事件。
            </p>
          </div>
          {items.length > 5 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {expanded ? '收起' : `展开全部 ${items.length} 条`}
            </button>
          )}
        </div>

        {loading && items.length === 0 ? (
          <div className="timeline-list">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="timeline-card skeleton-card">
                <div className="skel skel-sm" />
                <div className="skel skel-lg" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="radar-empty chamfer-sm">
            <div className="mono" style={{ fontWeight: 700 }}>
              暂无历史事件数据
            </div>
            <p className="section-desc">点击上方「SYNC」刷新重试。</p>
          </div>
        ) : (
          <div className="timeline-list">
            {visible.map((item, idx) => (
              <article
                key={item.id}
                className={`timeline-row ${idx === 0 ? 'is-highlight' : ''}`}
              >
                <div className="timeline-rail">
                  <div className="timeline-date tabular year-mark">{item.year}</div>
                  <div className="timeline-code">CE // {dateLabel}</div>
                  <div className="vernier-ticks" aria-hidden="true">
                    <span className="vernier-tick long" />
                    <span className="vernier-tick short" />
                    <span className="vernier-tick short" />
                    <span className="vernier-tick long" />
                    <span className="vernier-tick short" />
                  </div>
                </div>

                <div className="timeline-card history-card">
                  <div className="history-card-content">
                    <div className="timeline-card-head">
                      <span className="cat-badge HISTORY">HISTORY</span>
                      <span className="timeline-subtitle">{item.title}</span>
                    </div>
                    <h3 className="timeline-title history-title">{item.text}</h3>
                    {item.summary && <p className="timeline-summary">{item.summary}</p>}
                    <div className="timeline-foot">
                      <span className="tag">#{dateLabel}</span>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-link"
                      >
                        WIKIPEDIA
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>

                  {item.imageUrl && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="history-thumb"
                      tabIndex={-1}
                    >
                      <img
                        src={item.imageUrl}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget.parentElement as HTMLElement | null)?.remove();
                        }}
                      />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

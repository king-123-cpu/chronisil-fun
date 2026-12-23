import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TIMELINE_FILTERS, TIMELINE_ITEMS, type TimelineCategory } from '../data/siteData';

export function Timeline() {
  const [filter, setFilter] = useState<'ALL' | TimelineCategory>('ALL');

  const counts = useMemo(() => {
    const map: Record<'ALL' | TimelineCategory, number> = {
      ALL: TIMELINE_ITEMS.length,
      BUILD: 0,
      MILESTONE: 0,
      IDEA: 0,
    };
    for (const item of TIMELINE_ITEMS) {
      map[item.category] += 1;
    }
    return map;
  }, []);

  const visibleItems = useMemo(
    () =>
      filter === 'ALL'
        ? TIMELINE_ITEMS
        : TIMELINE_ITEMS.filter((item) => item.category === filter),
    [filter],
  );

  return (
    <section id="timeline" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">01 // CHRONICLE</div>
            <h2 className="section-title">游标编年史</h2>
            <p className="section-desc">按精密刻度记录项目、节点与待实现的想法。</p>
          </div>

          <div className="filter-row" role="tablist" aria-label="Filter timeline entries">
            {TIMELINE_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                className={`filter-pill ${filter === f.key ? 'active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                <span>{f.label}</span>
                <span className="filter-count tabular">{counts[f.key]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="timeline-list">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className={`timeline-row ${item.highlight ? 'is-highlight' : ''}`}
            >
              <div className="timeline-rail">
                <div className="timeline-date tabular">{item.date}</div>
                <div className="timeline-code">{item.code}</div>
                <div className="vernier-ticks" aria-hidden="true">
                  <span className="vernier-tick long" />
                  <span className="vernier-tick short" />
                  <span className="vernier-tick short" />
                  <span className="vernier-tick long" />
                  <span className="vernier-tick short" />
                </div>
              </div>

              <div className="timeline-card">
                <div className="timeline-card-head">
                  <span className={`cat-badge ${item.category}`}>{item.category}</span>
                  <span className="timeline-subtitle">{item.subtitle}</span>
                </div>

                <h3 className="timeline-title">{item.title}</h3>
                <p className="timeline-summary">{item.summary}</p>

                <div className="timeline-foot">
                  <div className="tag-list">
                    {item.tags.map((tag) => (
                      <span key={tag} className="tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  {item.link && (
                    <a
                      href={item.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-link"
                    >
                      {item.link.label}
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Dices,
  Flame,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { NEWS_CATEGORY_META } from '../data/siteData';
import type { NewsFilter, NewsItem, SourceHealth } from '../types/news';

function formatRelativeTime(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'LIVE';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return '刚刚';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return iso.slice(5, 10);
}

function formatSyncTime(iso?: string): string {
  if (!iso) return '--:--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--:--';
  return d.toLocaleTimeString('zh-CN', { hour12: false });
}

interface NewsRadarProps {
  items: NewsItem[];
  savedItems: NewsItem[];
  savedUrls: Set<string>;
  sources: SourceHealth[];
  syncedAt?: string;
  cached?: boolean;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onToggleSave: (item: NewsItem) => void;
  onRandomPick: () => void;
}

export function NewsRadar({
  items,
  savedItems,
  savedUrls,
  sources,
  syncedAt,
  cached,
  loading,
  refreshing,
  error,
  onRefresh,
  onToggleSave,
  onRandomPick,
}: NewsRadarProps) {
  const [filter, setFilter] = useState<NewsFilter>('ALL');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<NewsFilter, number> = {
      ALL: items.length,
      GEEK: 0,
      HOT: 0,
      SPACE: 0,
      SAVED: savedItems.length,
    };
    for (const item of items) {
      map[item.category] += 1;
    }
    return map;
  }, [items, savedItems]);

  const filtered = useMemo(() => {
    const base =
      filter === 'SAVED'
        ? savedItems
        : filter === 'ALL'
          ? items
          : items.filter((item) => item.category === filter);

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q),
    );
  }, [filter, items, savedItems, query]);

  // Promote up to 2 items with thumbnails as featured editorial cards when unfiltered
  const { featured, rest } = useMemo(() => {
    if (query.trim() || filter === 'SAVED' || filtered.length < 4) {
      return { featured: [] as NewsItem[], rest: filtered };
    }
    const withImg = filtered.filter((item) => Boolean(item.imageUrl)).slice(0, 2);
    if (withImg.length === 0) {
      return { featured: filtered.slice(0, 2), rest: filtered.slice(2) };
    }
    const featuredIds = new Set(withImg.map((i) => i.id));
    if (withImg.length < 2) {
      const filler = filtered.find((i) => !featuredIds.has(i.id));
      if (filler) {
        withImg.push(filler);
        featuredIds.add(filler.id);
      }
    }
    return {
      featured: withImg,
      rest: filtered.filter((i) => !featuredIds.has(i.id)),
    };
  }, [filtered, filter, query]);

  return (
    <section id="radar" className="section radar-section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">01 // LIVE RADAR</div>
            <h2 className="section-title">实时趣味情报局</h2>
            <p className="section-desc">
              聚合极客奇闻、中文热议、航天与冷门科学发现 — 点击卡片直达原文，右上角可收藏。
            </p>
          </div>
          <div className="sync-meta mono tabular">
            <span>SYNC {formatSyncTime(syncedAt)}</span>
            {cached && <span className="cache-pill">EDGE HIT</span>}
          </div>
        </div>

        {/* Live source health strip */}
        {sources.length > 0 && (
          <div className="source-strip" aria-label="Live feed source status">
            {sources.map((src) => (
              <span key={src.id} className={`source-chip ${src.ok ? 'ok' : 'down'}`}>
                <span className="source-dot" />
                <span>{src.name}</span>
                <span className="source-count tabular">{src.ok ? src.count : '×'}</span>
              </span>
            ))}
          </div>
        )}

        {/* Controls toolbar */}
        <div className="radar-toolbar">
          <div className="filter-row" role="tablist" aria-label="Filter news category">
            {NEWS_CATEGORY_META.map((cat) => (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={filter === cat.key}
                className={`filter-pill ${filter === cat.key ? 'active' : ''}`}
                onClick={() => setFilter(cat.key)}
              >
                <span>{cat.zh}</span>
                <span className="filter-count tabular">{counts[cat.key]}</span>
              </button>
            ))}
          </div>

          <div className="radar-tools-right">
            <div className="radar-search">
              <Search size={13} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选标题 / 来源..."
                aria-label="Search live news"
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <button type="button" className="btn btn-ghost btn-sm" onClick={onRandomPick}>
              <Dices size={13} />
              盲盒
            </button>

            <button
              type="button"
              className="btn btn-volt btn-sm chamfer-sm"
              onClick={onRefresh}
              disabled={refreshing || loading}
            >
              <RefreshCw size={13} className={refreshing || loading ? 'spin' : ''} />
              SYNC
            </button>
          </div>
        </div>

        {/* Loading skeletons */}
        {loading && items.length === 0 && (
          <div className="news-grid" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="news-card skeleton-card">
                <div className="skel skel-sm" />
                <div className="skel skel-lg" />
                <div className="skel skel-md" />
                <div className="skel skel-md" />
              </div>
            ))}
          </div>
        )}

        {/* Error panel */}
        {!loading && error && items.length === 0 && (
          <div className="radar-empty chamfer-sm">
            <div className="mono" style={{ color: 'var(--danger)', fontWeight: 700 }}>
              SIGNAL LOST // {error}
            </div>
            <p className="section-desc">暂时未能连接到实时新闻边缘节点，请稍后重试。</p>
            <button type="button" className="btn btn-volt btn-sm" onClick={onRefresh}>
              <RefreshCw size={13} />
              重新同步
            </button>
          </div>
        )}

        {/* Empty filter state */}
        {!loading && !error && filtered.length === 0 && (
          <div className="radar-empty chamfer-sm">
            <div className="mono" style={{ fontWeight: 700 }}>
              {filter === 'SAVED' ? '收藏夹还是空的' : '没有匹配的情报条目'}
            </div>
            <p className="section-desc">
              {filter === 'SAVED'
                ? '点击任意新闻卡片右上角的书签图标，就能把它存进你的本地情报收藏夹。'
                : '换个关键词或切回「全部」试试。'}
            </p>
          </div>
        )}

        {/* Featured Editorial Row */}
        {featured.length > 0 && (
          <div className="featured-grid">
            {featured.map((item) => {
              const saved = savedUrls.has(item.url);
              return (
                <article key={item.id} className="featured-card chamfer-sm">
                  {item.imageUrl && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="featured-media"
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
                  <div className="featured-body">
                    <div className="news-card-head">
                      <div className="news-meta-left">
                        <span className={`cat-badge ${item.category}`}>{item.category}</span>
                        <span className="news-source">{item.source}</span>
                      </div>
                      <button
                        type="button"
                        className={`save-btn ${saved ? 'saved' : ''}`}
                        onClick={() => onToggleSave(item)}
                        aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
                        title={saved ? '取消收藏' : '收藏到浏览器'}
                      >
                        {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      </button>
                    </div>

                    <a href={item.url} target="_blank" rel="noreferrer" className="news-title-link">
                      <h3 className="featured-title">{item.title}</h3>
                    </a>
                    <p className="news-summary">{item.summary}</p>

                    <div className="news-card-foot">
                      <div className="news-foot-meta tabular">
                        <span>{formatRelativeTime(item.publishedAt)}</span>
                        {item.heatLabel && (
                          <span className="heat-badge">
                            <Flame size={11} />
                            {item.heatLabel}
                          </span>
                        )}
                      </div>
                      <a href={item.url} target="_blank" rel="noreferrer" className="inline-link">
                        READ
                        <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Main Responsive News Grid */}
        {rest.length > 0 && (
          <div className="news-grid">
            {rest.map((item) => {
              const saved = savedUrls.has(item.url);
              return (
                <article key={item.id} className="news-card">
                  <div className="news-card-head">
                    <div className="news-meta-left">
                      <span className={`cat-badge ${item.category}`}>{item.category}</span>
                      <span className="news-source" title={item.source}>
                        {item.source}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`save-btn ${saved ? 'saved' : ''}`}
                      onClick={() => onToggleSave(item)}
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
                      title={saved ? '取消收藏' : '收藏到浏览器'}
                    >
                      {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                    </button>
                  </div>

                  <a href={item.url} target="_blank" rel="noreferrer" className="news-title-link">
                    <h3 className="news-title">{item.title}</h3>
                  </a>
                  <p className="news-summary">{item.summary}</p>

                  <div className="news-card-foot">
                    <div className="news-foot-meta tabular">
                      <span>{formatRelativeTime(item.publishedAt)}</span>
                      {item.heatLabel && (
                        <span className="heat-badge">
                          <Flame size={11} />
                          {item.heatLabel}
                        </span>
                      )}
                    </div>
                    <a href={item.url} target="_blank" rel="noreferrer" className="inline-link">
                      OPEN
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

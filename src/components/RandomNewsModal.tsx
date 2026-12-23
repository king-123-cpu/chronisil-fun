import { useEffect } from 'react';
import { ArrowUpRight, Dices, Flame, History, X } from 'lucide-react';
import type { HistoryItem, NewsItem } from '../types/news';

export type RandomPickPayload =
  | { kind: 'news'; item: NewsItem }
  | { kind: 'history'; item: HistoryItem };

interface RandomNewsModalProps {
  pick: RandomPickPayload | null;
  onClose: () => void;
  onNext: () => void;
}

export function RandomNewsModal({ pick, onClose, onNext }: RandomNewsModalProps) {
  useEffect(() => {
    if (!pick) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pick, onClose]);

  if (!pick) return null;

  const isNews = pick.kind === 'news';
  const imageUrl = pick.item.imageUrl;

  return (
    <div className="palette-backdrop" onClick={onClose} role="presentation">
      <div
        className="random-dialog chamfer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Random news spotlight"
      >
        <div className="random-head">
          <span className="role-chip">
            {isNews ? <Dices size={12} /> : <History size={12} />}
            {isNews ? `RANDOM DROP // ${pick.item.category}` : `TIME CAPSULE // ${pick.item.year}`}
          </span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={14} />
          </button>
        </div>

        {imageUrl && (
          <div className="random-media">
            <img
              src={imageUrl}
              alt=""
              onError={(e) => {
                (e.currentTarget.parentElement as HTMLElement | null)?.remove();
              }}
            />
          </div>
        )}

        <div className="random-body">
          <div className="random-meta mono tabular">
            <span>{isNews ? pick.item.source : `维基百科 · 历史上的今天 (${pick.item.year})`}</span>
            {isNews && pick.item.heatLabel && (
              <span className="heat-badge">
                <Flame size={11} />
                {pick.item.heatLabel}
              </span>
            )}
          </div>

          <h3 className="random-title">{isNews ? pick.item.title : pick.item.text}</h3>
          <p className="random-summary">
            {isNews ? pick.item.summary : pick.item.summary ?? pick.item.title}
          </p>

          <div className="random-actions">
            <a
              href={pick.item.url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-volt chamfer-sm"
            >
              阅读原文
              <ArrowUpRight size={15} />
            </a>
            <button type="button" className="btn btn-ghost" onClick={onNext}>
              <Dices size={15} />
              换一条
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export type NewsCategory = 'GEEK' | 'HOT' | 'SPACE';

export type NewsFilter = 'ALL' | NewsCategory | 'SAVED';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  sourceId: string;
  category: NewsCategory;
  publishedAt: string;
  heatLabel?: string;
  imageUrl?: string;
}

export interface HistoryItem {
  id: string;
  year: number;
  text: string;
  title: string;
  summary?: string;
  url: string;
  imageUrl?: string;
}

export interface SourceHealth {
  id: string;
  name: string;
  category: NewsCategory | 'HISTORY';
  ok: boolean;
  count: number;
}

export interface NewsFeedResponse {
  syncedAt: string;
  dateLabel: string;
  cached: boolean;
  sources: SourceHealth[];
  items: NewsItem[];
  history: HistoryItem[];
}

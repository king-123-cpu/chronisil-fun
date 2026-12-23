import { useCallback, useEffect, useState } from 'react';
import type { NewsFeedResponse, NewsItem } from '../types/news';

const SAVED_KEY = 'chronisil-saved-news';

function loadSavedItems(): NewsItem[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useNewsFeed() {
  const [data, setData] = useState<NewsFeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<NewsItem[]>(loadSavedItems);

  const fetchFeed = useCallback(async (force = false) => {
    if (force) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const endpoint = force ? '/api/news?refresh=1' : '/api/news';
      const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as NewsFeedResponse;
      if (!Array.isArray(json.items)) {
        throw new Error('Invalid feed payload');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : '拉取实时情报失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed(false);
  }, [fetchFeed]);

  const toggleSave = useCallback((item: NewsItem) => {
    setSavedItems((prev) => {
      const exists = prev.some((x) => x.url === item.url);
      const next = exists ? prev.filter((x) => x.url !== item.url) : [item, ...prev].slice(0, 50);
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const savedUrls = new Set(savedItems.map((i) => i.url));

  return {
    data,
    loading,
    refreshing,
    error,
    refresh: () => fetchFeed(true),
    savedItems,
    savedUrls,
    toggleSave,
  };
}

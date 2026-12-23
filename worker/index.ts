// ============================================================================
// CHRONISIL.FUN // Cloudflare Worker Edge News Aggregator
// Route: GET /api/news  (supports ?refresh=1 to bypass 10-minute edge cache)
// Non-/api/* requests are served directly from Cloudflare Static Assets.
// ============================================================================

import type {
  HistoryItem,
  NewsCategory,
  NewsFeedResponse,
  NewsItem,
  SourceHealth,
} from '../src/types/news';

interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const USER_AGENT = 'ChronisilFun/1.0 (+https://chronisil.fun)';
const FETCH_TIMEOUT_MS = 4500;
const CACHE_TTL_SEC = 600;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    });
}

function cleanText(raw: string | undefined, maxLen = 150): string {
  if (!raw) return '';
  const unescaped = decodeHtmlEntities(decodeHtmlEntities(raw));
  const stripped = unescaped
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length <= maxLen) return stripped;
  return `${stripped.slice(0, maxLen).trimEnd()}…`;
}

function safeIsoDate(raw?: string | number): string {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const ms = raw < 10_000_000_000 ? raw * 1000 : raw;
    const d = new Date(ms);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  if (typeof raw === 'string' && raw.trim()) {
    const d = new Date(raw.trim());
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return new Date().toISOString();
}

function safeUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = decodeHtmlEntities(raw).trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return undefined;
}

function extractTag(block: string, tag: string): string | undefined {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(re);
  return match ? match[1] : undefined;
}

function extractAttr(block: string, tag: string, attr: string): string | undefined {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']+)["']`, 'i');
  const match = block.match(re);
  return match ? match[1] : undefined;
}

function extractImageFromHtml(html?: string): string | undefined {
  if (!html) return undefined;
  const decoded = decodeHtmlEntities(html);
  const match = decoded.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  return match ? match[1] : undefined;
}

interface ParsedFeedEntry {
  title: string;
  summary: string;
  url: string;
  publishedAt: string;
  imageUrl?: string;
}

function parseRssItems(xml: string, limit: number): ParsedFeedEntry[] {
  const blocks = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>|<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi);
  if (!blocks) return [];

  const results: ParsedFeedEntry[] = [];
  for (const block of blocks) {
    if (results.length >= limit) break;
    const rawTitle = extractTag(block, 'title');
    const title = cleanText(rawTitle, 110);
    if (!title) continue;

    const rawLink =
      extractTag(block, 'link') ??
      extractAttr(block, 'link', 'href') ??
      extractTag(block, 'guid');
    const url = safeUrl(rawLink);
    if (!url) continue;

    const rawContent =
      extractTag(block, 'description') ??
      extractTag(block, 'summary') ??
      extractTag(block, 'content:encoded') ??
      extractTag(block, 'content');
    const summary = cleanText(rawContent, 155) || '点击阅读原文查看完整内容。';

    const rawDate =
      extractTag(block, 'pubDate') ??
      extractTag(block, 'published') ??
      extractTag(block, 'updated') ??
      extractTag(block, 'dc:date');

    const imageUrl =
      safeUrl(extractAttr(block, 'media:content', 'url')) ??
      safeUrl(extractAttr(block, 'media:thumbnail', 'url')) ??
      safeUrl(extractAttr(block, 'enclosure', 'url')) ??
      extractImageFromHtml(rawContent);

    results.push({
      title,
      summary,
      url,
      publishedAt: safeIsoDate(rawDate),
      imageUrl: imageUrl && /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(imageUrl) ? undefined : imageUrl,
    });
  }
  return results;
}

async function fetchText(url: string, accept = '*/*'): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: accept,
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.text();
}

async function fetchJson<T>(url: string): Promise<T> {
  const text = await fetchText(url, 'application/json');
  return JSON.parse(text) as T;
}

async function fetchRssSource(
  sourceId: string,
  sourceName: string,
  category: NewsCategory,
  feedUrl: string,
  limit: number,
): Promise<NewsItem[]> {
  const xml = await fetchText(feedUrl, 'application/rss+xml, application/atom+xml, application/xml, text/xml');
  const entries = parseRssItems(xml, limit);
  return entries.map((entry, idx) => ({
    id: `${sourceId}-${idx}-${hashShort(entry.url)}`,
    title: entry.title,
    summary: entry.summary,
    url: entry.url,
    source: sourceName,
    sourceId,
    category,
    publishedAt: entry.publishedAt,
    imageUrl: entry.imageUrl,
  }));
}

function hashShort(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h) ^ input.charCodeAt(i);
  }
  return Math.abs(h >>> 0).toString(36).slice(0, 6);
}

async function fetchHackerNews(): Promise<NewsItem[]> {
  const ids = await fetchJson<number[]>('https://hacker-news.firebaseio.com/v0/topstories.json');
  const slice = ids.slice(0, 12);
  const settled = await Promise.allSettled(
    slice.map((id) =>
      fetchJson<{
        id: number;
        title?: string;
        url?: string;
        score?: number;
        descendants?: number;
        time?: number;
        type?: string;
      }>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`),
    ),
  );

  const items: NewsItem[] = [];
  for (const res of settled) {
    if (res.status !== 'fulfilled') continue;
    const item = res.value;
    if (!item || !item.title || item.type !== 'story') continue;
    const url = safeUrl(item.url) ?? `https://news.ycombinator.com/item?id=${item.id}`;
    let host = 'news.ycombinator.com';
    try {
      host = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      // keep default
    }
    items.push({
      id: `hn-${item.id}`,
      title: cleanText(item.title, 110),
      summary: `Hacker News 热榜 · 外链站点 ${host} · 当前 ${item.score ?? 0} 赞 / ${item.descendants ?? 0} 条讨论。`,
      url,
      source: 'Hacker News',
      sourceId: 'hn',
      category: 'GEEK',
      publishedAt: safeIsoDate(item.time),
      heatLabel: `${item.score ?? 0} pts · ${item.descendants ?? 0} 评`,
    });
    if (items.length >= 8) break;
  }
  return items;
}

async function fetchV2ex(): Promise<NewsItem[]> {
  const topics = await fetchJson<
    Array<{
      id: number;
      title?: string;
      content?: string;
      url?: string;
      replies?: number;
      created?: number;
      node?: { title?: string };
    }>
  >('https://www.v2ex.com/api/topics/hot.json');

  return topics.slice(0, 8).map((t) => ({
    id: `v2ex-${t.id}`,
    title: cleanText(t.title, 110) || 'V2EX 热门讨论',
    summary: cleanText(t.content, 150) || `来自 ${t.node?.title ?? 'V2EX'} 节点的高热度讨论，已有 ${t.replies ?? 0} 条回复。`,
    url: safeUrl(t.url) ?? `https://www.v2ex.com/t/${t.id}`,
    source: t.node?.title ? `V2EX · ${t.node.title}` : 'V2EX',
    sourceId: 'v2ex',
    category: 'HOT',
    publishedAt: safeIsoDate(t.created),
    heatLabel: `${t.replies ?? 0} 回复`,
  }));
}

async function fetchSpaceflightNews(): Promise<NewsItem[]> {
  const payload = await fetchJson<{
    results?: Array<{
      id: number;
      title?: string;
      summary?: string;
      url?: string;
      news_site?: string;
      published_at?: string;
      image_url?: string;
    }>;
  }>('https://api.spaceflightnewsapi.net/v4/articles/?limit=8');

  const results = payload.results ?? [];
  return results
    .filter((a) => a.title && safeUrl(a.url))
    .map((a) => ({
      id: `sf-${a.id}`,
      title: cleanText(a.title, 110),
      summary: cleanText(a.summary, 155) || '最新宇宙航天与发射动态报道。',
      url: safeUrl(a.url)!,
      source: a.news_site ? `Space · ${a.news_site}` : 'Spaceflight News',
      sourceId: 'spaceflight',
      category: 'SPACE',
      publishedAt: safeIsoDate(a.published_at),
      imageUrl: safeUrl(a.image_url),
    }));
}

interface WikiOnThisDayPayload {
  selected?: Array<{
    year?: number;
    text?: string;
    pages?: Array<{
      title?: string;
      normalizedtitle?: string;
      extract?: string;
      thumbnail?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    }>;
  }>;
}

function getUtcPlus8DateParts() {
  const now = new Date();
  const shanghaiMs = now.getTime() + 8 * 3600_000;
  const sh = new Date(shanghaiMs);
  const mm = String(sh.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(sh.getUTCDate()).padStart(2, '0');
  return { mm, dd, dateLabel: `${mm}月${dd}日` };
}

async function fetchOnThisDay(): Promise<{ items: HistoryItem[]; dateLabel: string }> {
  const { mm, dd, dateLabel } = getUtcPlus8DateParts();

  const parsePayload = (data: WikiOnThisDayPayload, lang: 'zh' | 'en'): HistoryItem[] => {
    const selected = data.selected ?? [];
    const mapped: HistoryItem[] = [];
    for (let i = 0; i < selected.length; i++) {
      const ev = selected[i];
      if (!ev.year || !ev.text) continue;
      const page = ev.pages?.[0];
      const url =
        safeUrl(page?.content_urls?.desktop?.page) ??
        `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page?.title ?? `${mm}_${dd}`)}`;
      mapped.push({
        id: `hist-${lang}-${ev.year}-${i}`,
        year: ev.year,
        text: cleanText(ev.text, 220),
        title: cleanText(page?.normalizedtitle ?? page?.title ?? `${ev.year} 年今日`, 80),
        summary: page?.extract ? cleanText(page.extract, 150) : undefined,
        url,
        imageUrl: safeUrl(page?.thumbnail?.source),
      });
    }
    // Sort newest first while keeping variety across eras (max 10)
    mapped.sort((a, b) => b.year - a.year);
    if (mapped.length <= 10) return mapped;
    const step = mapped.length / 10;
    const sampled: HistoryItem[] = [];
    for (let i = 0; i < 10; i++) {
      sampled.push(mapped[Math.min(mapped.length - 1, Math.floor(i * step))]);
    }
    return sampled;
  };

  try {
    const zh = await fetchJson<WikiOnThisDayPayload>(
      `https://zh.wikipedia.org/api/rest_v1/feed/onthisday/selected/${mm}/${dd}`,
    );
    const items = parsePayload(zh, 'zh');
    if (items.length > 0) return { items, dateLabel };
  } catch {
    // Fallback to English Wikipedia below
  }

  const en = await fetchJson<WikiOnThisDayPayload>(
    `https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/${mm}/${dd}`,
  );
  return { items: parsePayload(en, 'en'), dateLabel };
}

function dedupeAndSort(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  const deduped: NewsItem[] = [];
  for (const item of items) {
    const key = `${item.title.toLowerCase().replace(/\s+/g, '').slice(0, 32)}|${item.url}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }
  deduped.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return deduped;
}

export async function buildNewsFeed(): Promise<NewsFeedResponse> {
  const { dateLabel: fallbackDateLabel } = getUtcPlus8DateParts();

  const taskDefs = [
    {
      id: 'solidot',
      name: 'Solidot 奇客',
      category: 'GEEK' as const,
      run: () => fetchRssSource('solidot', 'Solidot 奇客', 'GEEK', 'https://www.solidot.org/index.rss', 8),
    },
    {
      id: 'hn',
      name: 'Hacker News',
      category: 'GEEK' as const,
      run: () => fetchHackerNews(),
    },
    {
      id: 'v2ex',
      name: 'V2EX 热议',
      category: 'HOT' as const,
      run: () => fetchV2ex(),
    },
    {
      id: 'sspai',
      name: '少数派',
      category: 'HOT' as const,
      run: () => fetchRssSource('sspai', '少数派', 'HOT', 'https://sspai.com/feed', 8),
    },
    {
      id: 'ifanr',
      name: '爱范儿',
      category: 'HOT' as const,
      run: () => fetchRssSource('ifanr', '爱范儿', 'HOT', 'https://www.ifanr.com/feed', 6),
    },
    {
      id: 'spaceflight',
      name: 'Spaceflight News',
      category: 'SPACE' as const,
      run: () => fetchSpaceflightNews(),
    },
    {
      id: 'sciencedaily',
      name: 'ScienceDaily 奇闻',
      category: 'SPACE' as const,
      run: () =>
        fetchRssSource(
          'sciencedaily',
          'ScienceDaily',
          'SPACE',
          'https://www.sciencedaily.com/rss/strange_offbeat.xml',
          8,
        ),
    },
  ];

  const [newsSettled, historySettled] = await Promise.all([
    Promise.allSettled(taskDefs.map((t) => t.run())),
    Promise.allSettled([fetchOnThisDay()]),
  ]);

  const sources: SourceHealth[] = [];
  const allItems: NewsItem[] = [];

  for (let i = 0; i < taskDefs.length; i++) {
    const def = taskDefs[i];
    const res = newsSettled[i];
    if (res.status === 'fulfilled' && res.value.length > 0) {
      allItems.push(...res.value);
      sources.push({ id: def.id, name: def.name, category: def.category, ok: true, count: res.value.length });
    } else {
      sources.push({ id: def.id, name: def.name, category: def.category, ok: false, count: 0 });
    }
  }

  let history: HistoryItem[] = [];
  let dateLabel = fallbackDateLabel;
  const histRes = historySettled[0];
  if (histRes.status === 'fulfilled' && histRes.value.items.length > 0) {
    history = histRes.value.items;
    dateLabel = histRes.value.dateLabel;
    sources.push({ id: 'wiki-today', name: '维基·历史今天', category: 'HISTORY', ok: true, count: history.length });
  } else {
    sources.push({ id: 'wiki-today', name: '维基·历史今天', category: 'HISTORY', ok: false, count: 0 });
  }

  return {
    syncedAt: new Date().toISOString(),
    dateLabel,
    cached: false,
    sources,
    items: dedupeAndSort(allItems),
    history,
  };
}

function getEdgeCache(): {
  match(req: Request): Promise<Response | undefined>;
  put(req: Request, res: Response): Promise<void>;
} | null {
  try {
    const c = (globalThis as unknown as { caches?: { default?: unknown } }).caches?.default;
    if (c && typeof (c as { match?: unknown }).match === 'function') {
      return c as {
        match(req: Request): Promise<Response | undefined>;
        put(req: Request, res: Response): Promise<void>;
      };
    }
  } catch {
    // ignore outside Cloudflare Workers runtime
  }
  return null;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/news') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 });
      }

      const bypassCache = url.searchParams.get('refresh') === '1';
      const cache = getEdgeCache();
      const cacheKey = new Request(`${url.origin}/api/news`, { method: 'GET' });

      if (!bypassCache && cache) {
        const hit = await cache.match(cacheKey);
        if (hit) {
          const data = (await hit.json()) as NewsFeedResponse;
          return new Response(JSON.stringify({ ...data, cached: true }), {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': `public, max-age=180, s-maxage=${CACHE_TTL_SEC}`,
              'X-Chronisil-Cache': 'HIT',
            },
          });
        }
      }

      try {
        const feed = await buildNewsFeed();
        const body = JSON.stringify(feed);
        const response = new Response(body, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': `public, max-age=180, s-maxage=${CACHE_TTL_SEC}`,
            'X-Chronisil-Cache': 'MISS',
          },
        });

        if (cache && feed.items.length > 0) {
          ctx.waitUntil(cache.put(cacheKey, response.clone()));
        }
        return response;
      } catch (err) {
        return new Response(
          JSON.stringify({
            error: 'FEED_AGGREGATION_FAILED',
            message: err instanceof Error ? err.message : 'Unknown error',
          }),
          {
            status: 502,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};

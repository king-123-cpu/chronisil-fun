import type { NewsFilter } from '../types/news';

export const SITE_PROFILE = {
  brand: 'CHRONISIL.FUN',
  handle: 'KING-123-CPU',
  role: 'LIVE RADAR // TIME LAB',
  headlineEn: 'CHRONISIL LIVE RADAR',
  headlineZh: '实时趣味情报雷达 · 时间游乐场',
  bio: '全球极客奇闻、宇宙航天新发现、中文热议与历史上的今天，由 Cloudflare Workers 每 10 分钟边缘实时聚合。',
  launchEpoch: '2026-12-23T05:00:00Z',
  githubUrl: 'https://github.com/king-123-cpu',
  repoUrl: 'https://github.com/king-123-cpu/chronisil-fun',
  email: 'hi@chronisil.fun',
  location: 'CN // UTC+8',
};

export const NEWS_CATEGORY_META: Array<{ key: NewsFilter; label: string; zh: string }> = [
  { key: 'ALL', label: 'ALL', zh: '全部' },
  { key: 'GEEK', label: 'GEEK', zh: '极客奇趣' },
  { key: 'HOT', label: 'HOT', zh: '热门生活' },
  { key: 'SPACE', label: 'SPACE', zh: '宇宙科学' },
  { key: 'SAVED', label: 'SAVED', zh: '收藏夹' },
];

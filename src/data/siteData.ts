// ============================================================================
// CHRONISIL.FUN 个人数据配置中心
// 修改这里的文字、链接、时间轴记录和此刻状态，推送到 GitHub 即可自动更新上线。
// ============================================================================

export type TimelineCategory = 'BUILD' | 'MILESTONE' | 'IDEA';

export interface TimelineItem {
  id: string;
  date: string;
  code: string;
  category: TimelineCategory;
  title: string;
  subtitle: string;
  summary: string;
  tags: string[];
  highlight?: boolean;
  link?: { label: string; href: string };
}

export interface NowItem {
  id: string;
  code: string;
  label: string;
  title: string;
  detail: string;
  status: 'ACTIVE' | 'SYNC' | 'QUEUE';
}

export const SITE_PROFILE = {
  brand: 'CHRONISIL.FUN',
  handle: 'KING-123-CPU',
  role: 'BUILDER // EXPLORER',
  headlineEn: 'SILICON CHRONICLE & TIME PLAYGROUND',
  headlineZh: '硅基编年史 · 个人时间游乐场',
  bio: '用锋利的代码、精密的刻度和好玩的实验，记录时间流逝与每一次灵光一现。',
  launchEpoch: '2026-12-23T05:00:00Z', // 本站启动时间基准（UTC）
  githubUrl: 'https://github.com/king-123-cpu',
  repoUrl: 'https://github.com/king-123-cpu/chronisil-fun',
  email: 'hi@chronisil.fun',
  location: 'CN // UTC+8',
};

// 编年史时间轴条目（按时间倒序排列）
export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'v1-launch',
    date: '2026.12.23',
    code: 'LOG-005',
    category: 'MILESTONE',
    title: 'chronisil.fun 正式点亮 · Titanium Volt v1.0',
    subtitle: 'DOMAIN ACQUIRED & DEPLOYED',
    summary:
      '注册新域名并打通 GitHub → Cloudflare Workers 自动部署管线。第一版采用钛银伏特高反差美学，集成毫秒级实时时钟、反应速度测试、脉冲计时器与交互终端。',
    tags: ['Cloudflare', 'React 19', 'Titanium Volt'],
    highlight: true,
    link: { label: 'VIEW REPO', href: 'https://github.com/king-123-cpu/chronisil-fun' },
  },
  {
    id: 'edge-pipeline',
    date: '2026.12',
    code: 'LOG-004',
    category: 'BUILD',
    title: '边缘静态部署与自动化工作流',
    subtitle: 'GITOPS // ZERO-CONFIG CI',
    summary:
      '配置 Wrangler v4 静态资源托管与单页应用回退，每次 push 至 main 分支即可触发全球边缘节点秒级构建与发布。',
    tags: ['Wrangler', 'CI/CD', 'Edge'],
  },
  {
    id: 'interactive-lab',
    date: '2026.12',
    code: 'LOG-003',
    category: 'BUILD',
    title: 'Chrono Lab 交互游乐场原型',
    subtitle: 'HIGH-FREQUENCY MICRO TOOLS',
    summary:
      '围绕「时间」与「反应」打造三个零延迟小组件：Chrono Reflex 毫秒反应测试、Pulse Timer 专注计时器与支持快捷键/彩蛋指令的 Mini Terminal。',
    tags: ['performance.now', 'Web Audio', 'Canvas'],
  },
  {
    id: 'thesis-sprint',
    date: '2026.Q4',
    code: 'LOG-002',
    category: 'MILESTONE',
    title: '毕业设计与工程化冲刺',
    subtitle: 'RESEARCH & SYSTEM DESIGN',
    summary:
      '在学术研究与工程实践之间建立节奏感，整理开题方案、拆解技术架构，同时把零散的折腾记录沉淀进个人数字空间。',
    tags: ['Engineering', 'Focus', 'Sprint'],
  },
  {
    id: 'future-roadmap',
    date: 'NEXT',
    code: 'LOG-001',
    category: 'IDEA',
    title: '下一阶段：数字时光胶囊 & AI 实验舱',
    subtitle: 'ROADMAP // 2027',
    summary:
      '计划接入 Cloudflare D1 / KV，新增全站反应速度排行榜、发往未来的数字时光胶囊，以及基于 Workers AI 的趣味微型互动实验。',
    tags: ['D1 / KV', 'Workers AI', 'Roadmap'],
  },
];

// 此刻 NOW 板块卡片
export const NOW_ITEMS: NowItem[] = [
  {
    id: 'now-building',
    code: 'NOW-01',
    label: 'BUILDING',
    title: '打造 chronisil.fun v1',
    detail: '持续打磨高反差交互体验与更多好玩的「时间感」微型工具。',
    status: 'ACTIVE',
  },
  {
    id: 'now-exploring',
    code: 'NOW-02',
    label: 'EXPLORING',
    title: 'Cloudflare 全家桶与边缘计算',
    detail: '探索 Workers、D1、KV 和 Email Routing 在个人项目中的轻量组合。',
    status: 'SYNC',
  },
  {
    id: 'now-playing',
    code: 'NOW-03',
    label: 'LISTENING',
    title: 'Synthwave / Electronic Focus',
    detail: '写代码时偏好冷冽合成器与稳态鼓点，保持心流和速度感。',
    status: 'ACTIVE',
  },
  {
    id: 'now-reading',
    code: 'NOW-04',
    label: 'READING',
    title: '精密界面与交互设计笔记',
    detail: '研究工业仪表盘、等宽字体排版与 60fps 微动效克制原则。',
    status: 'QUEUE',
  },
];

// 技术栈标签
export const TECH_STACK: string[] = [
  'TypeScript',
  'React',
  'Cloudflare Workers',
  'Vite',
  'AI Workflows',
  'UI Systems',
];

// 编年史筛选分类
export const TIMELINE_FILTERS: Array<{ key: 'ALL' | TimelineCategory; label: string }> = [
  { key: 'ALL', label: 'ALL' },
  { key: 'BUILD', label: 'BUILD' },
  { key: 'MILESTONE', label: 'MILESTONE' },
  { key: 'IDEA', label: 'IDEA' },
];

export type WorkCategory = 'cloud-native' | 'desktop' | 'web-tools' | 'writing';

export type FeaturedWidgetKind =
  | 'baili-work'
  | 'bailicode-skill'
  | 'lan-beam'
  | 'hub'
  | 'wincleaner'
  | 'k1s'
  | 'picslim'
  | 'lexiloop';

export interface SiteCapability {
  label: string;
  code: string;
  level: number;
  items: string[];
}

export interface SiteAboutFocus {
  label: string;
  pct: number;
  note: string;
}

export interface SiteAboutPrinciple {
  code: string;
  title: string;
  desc: string;
}

export interface SiteAbout {
  kicker: string;
  title: string;
  lead: string;
  bio: string[];
  focusSplit: SiteAboutFocus[];
  principles: SiteAboutPrinciple[];
}

export interface SiteConfig {
  name: string;
  brandCode: string;
  handle: string;
  role: string;
  headline: string;
  subheadline: string;
  motto: string;
  mottoSource: string;
  github: string;
  x: string;
  xHandle: string;
  blog: string;
  homepage: string;
  issues: string;
  location: string;
  baidu_tongji?: string;
  /** 是否展示项目 GitHub Stars 数值；显式 false 时全站隐藏（默认展示） */
  showStars?: boolean;
  terminalHints: string[];
  capabilities: SiteCapability[];
  about: SiteAbout;
}

export interface WorkItem {
  id: string;
  name: string;
  shortName?: string;
  category: WorkCategory;
  featured?: boolean;
  widget?: FeaturedWidgetKind;
  badge: string;
  summary: string;
  description: string;
  highlights?: string[];
  notes?: string;
  cover?: string;
  screenshot?: string;
  /** 按语言区分的实机截图（zh / en / ja ...），未命中时回退 screenshot */
  screenshotI18n?: Record<string, string>;
  url?: string;
  github?: string;
  githubRepo?: string;
  download?: string;
  stack: string[];
  tags: string[];
}

export interface PortfolioData {
  site: SiteConfig;
  works: WorkItem[];
}

export interface CategoryMeta {
  id: WorkCategory | 'all';
  label: string;
  shortLabel: string;
  code: string;
}

export interface GithubRepoStats {
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

export interface GithubTelemetryState {
  status: 'idle' | 'loading' | 'live' | 'fallback';
  publicRepos: number;
  totalStars: number;
  followers: number;
  languages: Array<{ name: string; pct: number }>;
  repoMap: Record<string, GithubRepoStats>;
  fetchedAt: number | null;
}

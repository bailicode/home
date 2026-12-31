import rawPortfolio from './works.yaml';
import type { CategoryMeta, PortfolioData, WorkCategory, WorkItem } from '@/types/portfolio';

export const portfolio = rawPortfolio as PortfolioData;

/** 全站项目 Stars 展示开关（works.yaml site.showStars）；默认展示，显式 false 时隐藏 */
export const SHOW_STARS: boolean = portfolio.site.showStars !== false;

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', label: '全部作品', shortLabel: '全部', code: 'ALL' },
  { id: 'cloud-native', label: '云原生 & DevOps', shortLabel: '云原生', code: 'K8S' },
  { id: 'desktop', label: '桌面原生软件', shortLabel: '桌面端', code: 'APP' },
  { id: 'web-tools', label: 'Web 效率工具', shortLabel: 'Web 工具', code: 'WEB' },
  { id: 'writing', label: '写作 & 主题', shortLabel: '写作', code: 'DOC' },
];

export const CATEGORY_MAP: Record<WorkCategory, CategoryMeta> = {
  'cloud-native': CATEGORIES[1],
  desktop: CATEGORIES[2],
  'web-tools': CATEGORIES[3],
  writing: CATEGORIES[4],
};

export function getFeaturedWorks(): WorkItem[] {
  return portfolio.works.filter((w) => w.featured);
}

export function getWorkIndexLabel(workId: string): string {
  const idx = portfolio.works.findIndex((w) => w.id === workId);
  return String(idx + 1).padStart(2, '0');
}

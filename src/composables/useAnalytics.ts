export function initBaiduAnalytics(siteId?: string) {
  if (!siteId || typeof document === 'undefined') return;
  if (import.meta.env.DEV) return;
  if (document.querySelector(`script[data-baidu-tongji="${siteId}"]`)) return;
  const script = document.createElement('script');
  script.src = `https://hm.baidu.com/hm.js?${siteId}`;
  script.async = true;
  script.dataset.baiduTongji = siteId;
  document.head.appendChild(script);
}

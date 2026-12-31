# DECISIONS — 关键决策记录

## 2026-12-30 · 二开摸底基线（/baili-scan）

- 基线 commit：`bf49244`（main），扫描时工作区无未提交业务改动。
- 项目类型：Vue 3 + TypeScript + Vite 单页作品集，数据来自 `src/data/works.yaml`，无路由/无测试框架。
- 护栏体检：`npm run build` = `check:ux` + `vue-tsc --noEmit` + `vite build`，已接入 GitHub Actions；无单元/E2E 测试 → 定级「半护栏存量」。
- 建议档位：`light`（真实改动用 `npm run build` + 真实浏览器验证/截图 Proof）；批量连跑前先补行为测试再升 `strict`。

## 2026-12-30 · T1 FeaturedLab 改为切换台 STAGE 布局

- 选定 `_temp/design-demos/featured/demo-1-stage.html` 方案，仅改 `src/components/FeaturedLab.vue`，其余 widget、`App.vue`、数据与全局样式未动。
- 实现要点：4 个作品面板同时挂载并用 `grid-area: 1/1` 叠放 + `visibility/opacity` 交叉显隐，切走再切回保留 widget 内部状态；非激活面板加 `inert` 防键盘误入。
- 交互：索引 `role="tablist"` 复用 `utils/tablist.ts` 的 `handleTablistKeydown`（↑↓←→/Home/End）；`.deck` 内数字键 `1–N` 切换；上一项/下一项循环按钮；窄屏索引横向滑动并自动把当前项滚入视区（`scroll-snap` + `prefers-reduced-motion` 降级）。
- 验证：`npm run build`（check:ux 34 files OK + vue-tsc + vite build）通过；Playwright 生产预览实测暗/亮双主题、桌面 1440 与 390 移动端、widget 状态保留、WorkDrawer 抽屉、键盘导航与无横向溢出，控制台 0 报错（截图存 `%TEMP%/baili-featured-proof`）。

## 2026-12-31 · 隐藏项目 Stars + 配置开关 + 永久护栏

- 需求：项目 Stars 过小/有 0，先全站隐藏，并在配置文件提供开关。
- 开关：`src/data/works.yaml` → `site.showStars: false`（`SiteConfig.showStars?: boolean`，默认展示，显式 `false` 隐藏；后续星数增长改成 `true` 即可恢复）。
- 单一事实源：`src/data/portfolio.ts` 导出 `SHOW_STARS = portfolio.site.showStars !== false`；受控位置：`FeaturedLab.vue`（索引/舞台星数）、`WorksArchive.vue`（卡片/表格星数）、`WorkDrawer.vue`（仅隐藏 ★ Stars，保留 Forks/语言）、`HeroSection.vue` 与 `EngineerSpecSection.vue`（隐藏汇总 Total Stars/GITHUB STARS，并切换为紧凑网格保持排版；未隐藏 Public Repos/Followers）。
- 守卫边界：`src/components/widgets/HubWidget.vue` 的 `★` 是独立示例仓库数据，不属全站遥测，不受开关控制。
- 永久护栏：`scripts/check-ux-guardrails.mjs` 新增规则 5 —— 任何非 `widgets/` 文件渲染 `★ {{ ... }}` 必须引用 `SHOW_STARS`，否则 `npm run check:ux` / `npm run build` 失败（已用临时探针验证 exit 1）。
- 验证：`npm run build` 通过；Playwright 注入实时遥测缓存验证 `showStars:false` 时全站无 Stars 且无 4321 泄漏、抽屉保留 Forks、首屏/规格页网格正常；临时切 `showStars:true` 重建后星数全部恢复，再切回 `false` 重建复验（截图存 `%TEMP%/baili-stars-proof`）。

## 2026-12-31 · T3 精选舞台右侧改放实机截图 + 点击放大

- 需求：精选项目右侧区域放实图、点击可放大。
- 实现：`FeaturedLab.vue` 右侧舞台用 `work.screenshot` 替代 widget 作为主视觉，按 `screenshotI18n` 做语言回退（与 `WorkDrawer.vue` 逻辑一致）；16:10 边框容器 `object-fit: contain` 展示完整截图，叠加「点击放大」徽标。
- 灯箱：`<Teleport to="body">` + `useOverlayFocus`（滚动锁、焦点移入关闭按钮、Tab 循环、关闭后焦点回到触发按钮），`Escape` / 点击遮罩空白 / 关闭按钮均可退出；`z-index: 150`（高于 WorkDrawer 120 与 TerminalModal 140）；`prefers-reduced-motion` 下动效全关。
- 回退：截图缺失时复现原有 widget 分发；`<img>` 加载失败会把该作品记入 `failedShots` 并自动切回 widget。
- 文案：标题改为「精选代表作 · 实机预览」，section-desc 同步说明点击放大与回退逻辑。
- 验证：`npm run build` 通过；Playwright 实测 1440 双主题 + 390px 移动端 4 个精选截图路径与灯箱开关、Enter/ESC/Tab/焦点回收/body 滚动恢复、无横向溢出、控制台 0 报错（截图存 `%TEMP%/baili-featured-proof`）。

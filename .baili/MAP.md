# MAP — 结构地图与用户视角验证路径

> 基线：`bf49244`（main）· 扫描日期 2026-12-30 · 忽略 `node_modules/`、`dist/`、`.wrangler/`、`_temp/`、`promo/`

## 1. 核心目录职责表

| 路径 | 管什么 | 改动先看 |
| --- | --- | --- |
| `index.html` / `src/main.ts` | 页面壳、挂载点 `#app`、挂载 `tokens.css` + `global.css` | 改 meta/全局入口 |
| `src/App.vue` | 页面装配顺序、WorkDrawer / TerminalModal 状态、全局快捷键、遥测拉取 | 改区块顺序或全局交互 |
| `src/components/SiteHeader.vue` | 顶栏导航（#featured/#archive/#specs/#about）、⌘K 终端按钮、主题切换摇杆 | |
| `src/components/HeroSection.vue` | 首屏标题、引语、CTA、实时遥测铭牌 | |
| `src/components/FeaturedLab.vue` | **SECTION 01 精选实验台**：4 个 featured 作品切换台（左侧索引 + 右侧舞台：实机截图 + 点击放大灯箱；无截图时回退 widget 分发 + 规格/链接） | 本次改动目标 |
| `src/components/widgets/*.vue` | 8 个微缩交互面板（BailiWork / LanBeam / BailicodeSkill / Hub / WinCleaner / K1s / Picslim / Lexiloop） | 改某个作品交互 |
| `src/components/WorksArchive.vue` | SECTION 02 全量作品归档：分类过滤、`/` 搜索、画廊/规格表双视图 | |
| `src/components/WorkDrawer.vue` | 右侧作品规格抽屉（`work` 非空即打开） | |
| `src/components/TerminalModal.vue` + `src/utils/terminalEngine.ts` | ⌘K 迷你终端与命令解析（`ls` / `open` / `grep` / `k1s` / `theme` 等） | |
| `src/components/EngineerSpecSection.vue` / `AboutSection.vue` / `SiteFooter.vue` | 工程规格 / 关于 / 页脚区块 | |
| `src/components/BlueprintCover.vue` | 无封面作品的 SVG 工程蓝图生成 | |
| `src/components/AmbientField3D.vue` | 背景 3D 氛围层 | |
| `src/composables/*.ts` | `useTheme`（可复用，无 Pinia）、`useGithubTelemetry`（60 分钟缓存 + 静态兜底）、`useOverlayFocus`、`useAnalytics` | |
| `src/data/works.yaml` | 全站唯一数据源：`site` 配置 + 24 条 `works`（含 `featured` / `widget` / `summary` / `stack` / `links`） | 加/改作品 |
| `src/data/portfolio.ts` | YAML 类型化导出、`CATEGORIES`、`CATEGORY_MAP`、`getFeaturedWorks()`、`getWorkIndexLabel()` | |
| `src/styles/tokens.css` | 双主题 CSS 变量（颜色、字体、圆角、`--ease-*` / `--dur-*` 动效标尺） | 改色/动效标尺 |
| `src/styles/global.css` | 全局重置、`.container`、`.section-head`、`.status-led`、reduced-motion / focus-visible | 全局样式 |
| `src/utils/*.ts` | `tablist.ts`（tablist 方向键）、`ime.ts`（IME 组合态守卫）、`themeWipe.ts`、`terminalEngine.ts` | |
| `scripts/check-ux-guardrails.mjs` | UX 护栏静态检查（IME 守卫、focus-visible、content-visibility、blur 降级） | 新增护栏规则 |
| `scripts/generate-covers.mjs` | 生成 `public/covers/**` 蓝图封面 | 重生成封面 |
| `public/` | 静态资源：`logo.svg`、`favicon.ico`、`covers/`（暗/亮两套 svg） | |
| `.github/workflows/deploy.yml` | main 推送 → `npm run build` → GitHub Pages + Cloudflare Pages | |
| `_temp/design-demos/` | 历次设计 DEMO（standalone HTML，不参与 Vite 构建） | 参考稿，勿误判为生产代码 |

## 2. 主业务链路

1. **作品数据 → 首页展示**：`src/data/works.yaml` → `vite.config.ts` 的 `yamlPlugin` 转 JSON → `src/data/portfolio.ts`（`getFeaturedWorks()` 取 `featured: true` 的 4 条）→ `App.vue` 传给 `FeaturedLab` / `WorksArchive` → 点击标题或「规格详情」→ `openWorkDrawer(work)` → `WorkDrawer`。
2. ** FeaturedLab 微交互**：`FeaturedLab.vue` 按 `work.widget` 分发 8 个 widget 组件；widget 内部只用 `tablist.ts` 的 `handleTablistKeydown` 做键盘导航，不触网。
3. **全局快捷键**：`App.vue` `onGlobalKeydown`：⌘K/Ctrl+K 开关终端；`/` 聚焦归档搜索；`t` 切换主题；Konami Code 打开终端彩蛋。所有键盘处理先过 `isImeComposing(e)`。
4. **遥测**：`useGithubTelemetry` 拉取 GitHub 公开数据（60 分钟本地缓存），失败/离线时静默回退静态值。

## 3. 用户视角验证路径（Feature Map）

| # | 路径 | 怎么进与怎么验 |
| --- | --- | --- |
| F1 | 首页精选实验台 | 打开 `/` → 滚到「精选代表作 · 实机预览」→ 左侧 4 行索引 + 右侧单舞台（标题/摘要/实机截图/标签/链接）；点索引或用 ↑↓ 方向键、数字键 1–4、底部翻页按钮切换；点实机截图 → 全屏灯箱放大（ESC / 点击空白 / 关闭按钮退出）；点「规格详情 ↗」或标题 → 右侧抽屉打开；无截图作品回退 widget 面板；390px 下索引变横向滑动条 |
| F2 | 全量作品归档 | 滚到 SECTION 02 → 切分类/搜索（按 `/`）→ 画廊/规格表视图切换 → 点作品开抽屉 |
| F3 | 迷你终端 | 按 `⌘K` / `Ctrl+K` 或点顶栏「终端」→ 输入 `ls` / `open baili-desk` / `k1s get pods` → 回车有输出 |
| F4 | 双主题 | 按 `t` 或点右上摇杆 → 全站暗↔亮切换，刷新后保持 |
| F5 | 移动端布局 | 390px 宽度下首屏/实验台/归档无横向滚动，交互可点 |

## 4. 运行与验证命令

```bash
npm install
npm run dev        # Vite 本地开发
npm run check:ux   # UX 护栏静态检查（scripts/check-ux-guardrails.mjs）
npm run typecheck  # vue-tsc --noEmit
npm run build      # check:ux + typecheck + vite build（CI 同命令）
npm run preview    # 预览 dist
```

- 无测试框架；无 `.env.example`，无需本地环境变量（百度统计 ID 等内联在 `works.yaml`）。
- 部署触发：push `main` → `.github/workflows/deploy.yml`（GitHub Pages + Cloudflare Pages，后者需 `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`，缺失自动跳过）。

## 5. 隐形雷区与护栏体检

- **无单元/E2E 测试**：UI 回归只能靠 `check:ux` + `vue-tsc` + 真实浏览器手测/脚本。改 UI 必须补真实渲染验证与截图 Proof。
- **静态护栏易踩线**：`check-ux-guardrails.mjs` 会拦「含 Enter 键盘处理但无 IME 守卫」「`outline: none/0` 但无 `:focus-visible` 替代」「`content-visibility: auto` 缺 `contain-intrinsic-size`」「全屏遮罩 `backdrop-filter: blur` 缺 `@supports`」。新增键盘/焦点样式时留意。
- **全局键盘耦合**：`App.vue` 监听全局 keydown（`/`、`t`、⌘K、方向键），新组件若监听方向键/数字键要注意 `isTypingTarget` 与 `stopPropagation` 边界，避免和终端/归档搜索抢键。
- **FeaturedLab 与 widgets 的样式耦合**：`FeaturedLab.vue` 通过 `.bento-widget > :deep(*) { flex: 1 }` 让 widget 撑满卡片；改成新布局时需保留 widget 宽度/高度自适应的保证。
- **YAML 数据契约**：`works.yaml` 字段与 `src/types/portfolio.ts` 强绑定，改结构需两侧同步。
- **无路由**：锚点导航依赖 `#featured` / `#archive` / `#specs` / `#about`，TOC 与区块 id 必须一致。
- **5 层防线定级**：第 1 层（构建、类型检查、UX 脚本）已接入 CI；第 2 层（行为测试）缺失；第 3~5 层靠 README 与规则文件约定。属于「半护栏存量」，当前切片档位 `light`，验证时以 `npm run build` + 真实浏览器断言/截图为准；大批量连跑前建议先补最小行为测试脚本。

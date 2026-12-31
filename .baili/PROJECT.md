# PROJECT — 百里 / bailicode 工程师作品集（home）

## 项目定位

单页个人作品集站点：Vue 3 + TypeScript + Vite + YAML 数据驱动，深色/浅色双主题，包含精选代表作微交互实验台、全量作品归档、⌘K 迷你终端、GitHub 实时遥测，部署到 GitHub Pages / Cloudflare Pages。

## 技术栈

- 框架：Vue 3.5（`<script setup lang="ts">`，无路由、无全局状态库）
- 构建：Vite 6 + `@vitejs/plugin-vue`，`base: './'`（相对路径产物）
- 数据：`src/data/works.yaml` 经自定义 `yamlPlugin` 转 JSON 导入，类型见 `src/types/portfolio.ts`
- 样式：原生 CSS + CSS 变量（`src/styles/tokens.css` 双主题、`global.css` 全局）
- 无 UI 库、无 CSS 框架、无单元/端到端测试框架

## 术语词典

- **FeaturedLab / 精选实验台**：首页 SECTION 01，展示 4 个 `featured: true` 的代表作及其内嵌可交互 widget。
- **widget**：`src/components/widgets/*.vue` 的 8 个微缩可玩面板，由 `work.widget` 字段决定渲染哪个。
- **WorkDrawer**：右侧滑出的作品规格详情抽屉，由 `App.vue` 的 `activeWork` 控制。
- **TerminalModal**：⌘K / Ctrl+K 呼出的迷你终端，`src/utils/terminalEngine.ts` 解析命令。
- **theme / realm**：`useTheme` 管理的 `dark`（Anodized Obsidian）/ `light`（Drafting Paper）双主题，`t` 键切换。
- **guard / 护栏**：`scripts/check-ux-guardrails.mjs`（IME 守卫、focus-visible、reduced-motion、backdrop-filter 降级等）+ `vue-tsc` 类型检查。

## 护栏档位

- 当前建议：`light`（有 `npm run build` = `check:ux` + `vue-tsc` + `vite build` 三层机械门禁并接入 CI；但无单测/E2E，改 UI 需补真实浏览器验证与截图 Proof）。
- 5 层防线现状：第 1 层构建与类型检查、第 1.5 层 UX 守卫脚本已常态化；第 2 层自动化行为测试缺失；第 3~5 层依赖文档与约定（`README.md`、本档案、`AGENTS.md`）。
- 升级 `strict` 的前置：先在 `/baili-add` 里补最小浏览器断言/测试脚本。

## 入口文件

- `index.html` → `src/main.ts` → `src/App.vue`
- 组件装配、全局键盘（⌘K 终端、`/` 聚焦归档搜索、`t` 换主题、Konami Code）都在 `src/App.vue`

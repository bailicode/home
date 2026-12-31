# TODO — 百里作品集

> 状态：`[ ]` 待做 · `[~]` 进行中 · `[x]` 已完成 · `[!]` 阻塞
> 档位：light（`npm run build` + 真实浏览器验证/截图 Proof）

## 当前切片

- [x] T1 将首页 FeaturedLab 从 2×2 静态卡片网格改为「切换台 STAGE」布局（选定 DEMO 01）
  - 范围：仅 `src/components/FeaturedLab.vue`（必要时微调 `src/styles/global.css` 或 `tokens.css` 的新增变量），不改 widget 组件与数据契约
  - 验收：左侧 4 行索引 + 右侧单舞台，点击索引 / ↑↓ / 数字键 1–4 切换；桌面 4 作品面板与 widget 状态保留；「规格详情 ↗」仍触发原 `select` 事件；窄屏索引变横向滑动条、无横向溢出；`npm run build` 通过；真实浏览器桌面 + 390px 移动端验证并截图
  - 依赖：无

- [x] T2 精选代表作舞台外链改版：底部文字按钮 → 右上角图标按钮
  - 范围：`src/components/FeaturedLab.vue`、`src/utils/uiIcons.ts`、`src/styles/global.css`
  - 验收：在线版 / 下载 / GitHub 改为 34px 图标按钮移入 `.stage-top` 右侧，保留 `aria-label` + `title` 与 LIVE 绿色态；图标取自 lan-beam landing `ui-icons.js` 的 @thesvg/ui glass 图标（globe / download / social-github），按作品生成唯一 SVG id；底部 `.stage-foot` 仅留技术栈；`npm run build` 通过并经真实浏览器验证
  - 依赖：无

- [x] T3 精选代表作右侧舞台改放实机截图（点击放大灯箱）
  - 范围：仅 `src/components/FeaturedLab.vue`
  - 验收：右侧舞台主视觉改为 `work.screenshot`（含 `screenshotI18n` 语言回退），16:10 边框展示 + 「点击放大」徽标；点击 / Enter 打开全屏灯箱（Teleport + useOverlayFocus 锁滚动/焦点回收，ESC / 点击空白 / 关闭按钮退出）；截图缺失或加载失败时回退到原 widget 面板；双主题 + 390px 无横向溢出 + 无控制台报错 + `npm run build` 通过
  - 依赖：无

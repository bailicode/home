# 百里 / bailicode — 工程师作品集

> 吾尝终日不食，终夜不寝，以思，无益，不如学也 —— 荀子 · 劝学

一个基于 **Vue 3 + TypeScript + Vite + YAML** 构建的个人作品集网站，采用 **精密工程仪表 × 克制工业美学** 设计，支持暗夜石墨碳黑与工程制图暖白双主题切换、精选作品活体微交互实验台，以及随时按 `⌘K` 呼出的百里极客迷你终端。

- **主站地址**：[bailicode.com](https://bailicode.com/)
- **GitHub 主页**：[github.com/bailicode](https://github.com/bailicode)（未迁移仓库暂以 [github.com/yezihack](https://github.com/yezihack) 兜底）
- **技术博客**：[百里觅码](https://blog.bailicode.com/)

---

## 核心特性

- **双主题精密视觉**：默认暗夜石墨碳黑（Anodized Obsidian Dark），一键切换工程制图暖白（Drafting Paper Ivory），配国际信号橙视觉焦点。
- **4 个精选代表作「活体微交互」**：
  - `WinCleaner`：实时模拟仪表与可点击「一键优化内存」释放体验。
  - `k1s`：`kubectl → k1s` 命令压缩对比与模拟集群 Pod 状态栏。
  - `picslim`：可左右拖拽的前后画质/体积对比滑块与三档预设。
  - `词环 lexiloop`：3D 翻转迷你背词卡与浏览器 `US/UK` 发音朗读。
- **全局 `⌘K` 百里迷你终端**：支持 `k1s get pods`（把全部 15 个作品渲染为可点击的 K8s Pod）、`ls`、`open`、`grep`、`neofetch`、`theme` 以及程序员专属彩蛋（含 Konami Code）。
- **全量作品库与规格抽屉**：支持工程域分类、`/` 快捷搜索、画廊卡片/工程规格表双视图切换、右侧滑出式规格抽屉及键盘翻页。
- **GitHub 实时开源遥测**：自动拉取公开仓库与 Star 统计（60 分钟本地缓存 + 离线/限流静默静态兜底）。

---

## 本地开发

```bash
npm install
npm run dev
```

类型检查与生产构建：

```bash
npm run typecheck
npm run build
npm run preview
```

---

## 如何新增或修改作品

所有站点信息与作品数据统一维护在 [`src/data/works.yaml`](src/data/works.yaml) 中，无需修改组件代码：

```yaml
  - id: "my-new-tool"
    name: "工具名称"
    shortName: "简称"
    category: "cloud-native"   # cloud-native | desktop | web-tools | writing
    badge: "GO CLI"
    summary: "一句话亮点摘要"
    description: "更完整的背景与设计说明"
    highlights:
      - "核心特性 1"
      - "核心特性 2"
    cover: "https://..."       # 留空则自动生成定制瑞士工程蓝图封面
    url: "https://..."         # 在线访问地址（有则自动点亮 LIVE 绿灯）
    github: "https://github.com/bailicode/..."
    githubRepo: "bailicode/..." # 用于自动匹配实时 GitHub Stars
    download: ""               # 可选 Releases 下载地址
    stack: ["Go", "Kubernetes"]
    tags: ["k8s", "工具"]
```

---

## 部署说明

项目通过 `vite.config.ts` 中的 `base: './'` 输出相对路径产物，**同一份 `dist/` 可直接部署于根路径或任意子路径**：

- **GitHub Pages**：推送 `main` 由 `.github/workflows/deploy.yml` 自动构建并发布至 GitHub Pages。
- **Cloudflare Pages**：同一工作流内置 `deploy-cloudflare` 任务（`cloudflare/wrangler-action@v4`），在仓库 **Settings → Secrets and variables → Actions** 配置 `CLOUDFLARE_API_TOKEN`（Cloudflare Pages Edit 权限）与 `CLOUDFLARE_ACCOUNT_ID` 后即可随 `main` 同步部署至 Cloudflare Pages（`home` 项目）；若已在 Cloudflare Dashboard 绑定了 Git 集成，亦支持直接由 Cloudflare 自动构建 `npm run build` → `dist`。

---

**用工程的确定性，打磨有趣且趁手的工具。**

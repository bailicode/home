# AGENTS.md

本仓库采用 `.baili/` 轻量工程档案：

- `.baili/PROJECT.md`：项目定位、术语、护栏档位
- `.baili/MAP.md`：目录职责、主链路、用户视角验证路径（Feature Map）
- `.baili/TODO.md`：当前切片与依赖
- `.baili/DECISIONS.md`：关键决策与基线

## Baili Workflow

- 改动前先读 `.baili/MAP.md` 与 `.baili/TODO.md`，锁定最小文件范围，不做无关重构。
- 验证命令：`npm run build`（= `check:ux` + `vue-tsc --noEmit` + `vite build`）；UI 改动须补真实浏览器验证与截图 Proof，禁止只跑类型检查就宣称完成。
- 键盘/焦点/动效护栏：Enter 处理必须带 IME 守卫；`outline: none` 必须配 `:focus-visible`；新增动效须兼容 `prefers-reduced-motion`。
- 完成后同步回写 `.baili/TODO.md` / `MAP.md` / `DECISIONS.md`；未经用户确认不要提交或推送 Git。

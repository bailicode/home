import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(vue|css|ts)$/.test(entry)) out.push(full);
  }
  return out;
}

const files = walk(SRC).map((abs) => ({ abs, rel: relative(ROOT, abs).replace(/\\/g, '/'), text: readFileSync(abs, 'utf8') }));
const errors = [];

function check(cond, message) {
  if (!cond) errors.push(message);
}

const globalCss = files.find((f) => f.rel === 'src/styles/global.css')?.text ?? '';
check(/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(globalCss), 'global.css 缺少 prefers-reduced-motion 全局降级');
check(/:focus-visible/.test(globalCss), 'global.css 缺少统一 :focus-visible 焦点环');

for (const { rel, text } of files) {
  // 1. 裸 Enter 提交 / 快捷键必须有 IME 组合态守卫
  if (/['"]Enter['"]/.test(text) && /(keydown|onSubmit)/.test(text)) {
    check(
      /isImeComposing|isPlainEnter|composing\.value/.test(text),
      `${rel} 包含 Enter 键盘处理但缺少 IME 组合态守卫`,
    );
  }

  // 2. outline: none / 0 必须在同文件提供 :focus-visible 或 :focus-within 替代
  if (/outline:\s*(none|0)\b/.test(text)) {
    check(
      /:focus-visible|:focus-within/.test(text),
      `${rel} 清除了 outline 但未提供 :focus-visible / :focus-within 可见替代`,
    );
  }

  // 3. content-visibility: auto 必须配对 contain-intrinsic-size 防止滚动条跳动
  if (/content-visibility:\s*auto/.test(text)) {
    check(/contain-intrinsic-size/.test(text), `${rel} 使用 content-visibility: auto 但未配对 contain-intrinsic-size`);
  }

  // 4. 全屏遮罩的重度 blur 必须有降级保护
  if (/-backdrop\s*\{[^}]*backdrop-filter:\s*blur\(/s.test(text)) {
    check(/@supports\s*\(backdrop-filter/.test(text), `${rel} 全屏遮罩 blur 缺少 @supports 降级`);
  }

  // 5. 全站项目 Stars 展示必须受 SHOW_STARS 开关约束（works.yaml site.showStars）
  //    例外：widgets/ 下的自包含微缩演示面板用的是独立示例数据，不受全站遥测开关控制
  if (!rel.startsWith('src/components/widgets/') && /★\s*\{\{/.test(text)) {
    check(/SHOW_STARS/.test(text), `${rel} 渲染项目 Stars 但未受 SHOW_STARS 开关约束（见 src/data/portfolio.ts）`);
  }
}

if (errors.length) {
  console.error('UX guardrails FAILED:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`UX guardrails OK (${files.length} files scanned)`);

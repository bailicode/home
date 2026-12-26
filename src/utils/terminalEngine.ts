import type { SiteConfig, WorkItem } from '@/types/portfolio';
import type { ThemeMode } from '@/composables/useTheme';
import { CATEGORY_MAP } from '@/data/portfolio';

export interface TerminalLine {
  id: string;
  kind: 'cmd' | 'text' | 'muted' | 'accent' | 'success' | 'error' | 'code' | 'work-row';
  text: string;
  meta?: string;
  badge?: string;
  workId?: string;
}

export interface TerminalContext {
  site: SiteConfig;
  works: WorkItem[];
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  openWork: (work: WorkItem) => void;
}

export interface CommandResult {
  lines: Omit<TerminalLine, 'id'>[];
  clear?: boolean;
  close?: boolean;
}

const KNOWN_COMMANDS = [
  'help',
  'k1s get pods',
  'k1s po',
  'ls',
  'open',
  'grep',
  'neofetch',
  'whoami',
  'about',
  'motto',
  'theme',
  'ping',
  'coffee',
  'vim',
  'clear',
];

export function autocompleteCommand(input: string, works: WorkItem[]): string | null {
  const trimmed = input.trimStart();
  if (!trimmed) return null;

  if (trimmed.startsWith('open ')) {
    const partial = trimmed.slice(5).trim().toLowerCase();
    const match = works.find(
      (w) => w.id.toLowerCase().startsWith(partial) || (w.shortName ?? w.name).toLowerCase().includes(partial),
    );
    return match ? `open ${match.id}` : null;
  }

  const cmdMatch = KNOWN_COMMANDS.find((c) => c.startsWith(trimmed.toLowerCase()));
  return cmdMatch ?? null;
}

function findWork(works: WorkItem[], query: string): WorkItem | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    works.find((w) => w.id.toLowerCase() === q) ??
    works.find((w) => (w.shortName ?? '').toLowerCase() === q) ??
    works.find(
      (w) =>
        w.id.toLowerCase().includes(q) ||
        w.name.toLowerCase().includes(q) ||
        w.tags.some((t) => t.toLowerCase().includes(q)),
    )
  );
}

export function executeCommand(rawInput: string, ctx: TerminalContext): CommandResult {
  const input = rawInput.trim();
  if (!input) return { lines: [] };

  const lower = input.toLowerCase();
  const tokens = input.split(/\s+/);
  const cmd = tokens[0].toLowerCase();
  const args = tokens.slice(1);

  if (cmd === 'clear' || cmd === 'cls') {
    return { lines: [], clear: true };
  }

  if (cmd === 'exit' || cmd === 'quit') {
    return { lines: [{ kind: 'muted', text: 'logout — 已断开百里工作台会话。' }], close: true };
  }

  if (cmd === 'help' || cmd === '?') {
    return {
      lines: [
        { kind: 'accent', text: 'BAILI WORKBENCH SHELL // 可用指令清单' },
        { kind: 'code', text: `  k1s get pods          以 Kubernetes Pod 视图列出全部 ${ctx.works.length} 个作品（可点击打开）` },
        { kind: 'code', text: '  ls [domain]           列出作品目录（可选：cloud / desktop / web / writing）' },
        { kind: 'code', text: '  open <name> [--live]  打开作品规格抽屉（加 --live 直达在线站点）' },
        { kind: 'code', text: '  grep <keyword>        跨全部作品名称、描述、技术栈全文检索' },
        { kind: 'code', text: '  neofetch              打印百里系统规格与当前终端遥测信息' },
        { kind: 'code', text: '  whoami / about / motto 查看工程师简介、社交入口与《劝学》座右铭' },
        { kind: 'code', text: '  theme [dark|light]    即时切换暗夜石墨 / 工程制图宣纸主题' },
        { kind: 'code', text: '  clear / exit          清屏 / 关闭终端' },
        { kind: 'muted', text: '  彩蛋提示：试试 sudo、rm -rf /、ping、coffee 或 vim :)' },
      ],
    };
  }

  if (
    lower === 'k1s get pods' ||
    lower === 'k1s get po' ||
    lower === 'k1s po' ||
    lower === 'kubectl get pods' ||
    lower === 'kubectl get po'
  ) {
    const header: Omit<TerminalLine, 'id'> = {
      kind: 'muted',
      text: 'NAMESPACE    POD_NAME                      READY   STATUS    DOMAIN        (点击任意行查看规格)',
    };
    const rows: Omit<TerminalLine, 'id'>[] = ctx.works.map((w) => {
      const podName = `${w.id}-v2`.padEnd(28, ' ');
      const status = w.url ? 'Running' : 'Ready  ';
      const domain = CATEGORY_MAP[w.category].code.padEnd(6, ' ');
      return {
        kind: 'work-row',
        text: `baili-prod   ${podName}  1/1     ${status}   ${domain}`,
        meta: w.shortName || w.name,
        badge: w.url ? 'LIVE' : 'OSS',
        workId: w.id,
      };
    });
    return {
      lines: [
        { kind: 'success', text: `✓ Context: baili-prod · ${ctx.works.length} workloads healthy` },
        header,
        ...rows,
      ],
    };
  }

  if (cmd === 'ls' || cmd === 'dir') {
    const filter = (args[0] ?? '').toLowerCase();
    const aliasMap: Record<string, string> = {
      cloud: 'cloud-native',
      k8s: 'cloud-native',
      devops: 'cloud-native',
      desktop: 'desktop',
      app: 'desktop',
      web: 'web-tools',
      tools: 'web-tools',
      writing: 'writing',
      blog: 'writing',
      doc: 'writing',
    };
    const mapped = aliasMap[filter] ?? filter;
    const matched = mapped ? ctx.works.filter((w) => w.category === mapped) : ctx.works;

    if (!matched.length) {
      return {
        lines: [
          {
            kind: 'error',
            text: `ls: 未找到目录 "${filter}"。可用域：cloud、desktop、web、writing`,
          },
        ],
      };
    }

    return {
      lines: [
        { kind: 'accent', text: `total ${matched.length} works${mapped ? ` in /${mapped}` : ''}` },
        ...matched.map((w) => ({
          kind: 'work-row' as const,
          text: `${w.id.padEnd(20, ' ')}  ${w.name}`,
          meta: w.badge,
          badge: CATEGORY_MAP[w.category].code,
          workId: w.id,
        })),
      ],
    };
  }

  if (cmd === 'grep' || cmd === 'find' || cmd === 'search') {
    const keyword = args.join(' ').trim();
    if (!keyword) {
      return { lines: [{ kind: 'error', text: '用法：grep <关键词>（例如：grep k8s 或 grep wails）' }] };
    }
    const q = keyword.toLowerCase();
    const matched = ctx.works.filter((w) =>
      [w.id, w.name, w.summary, w.description, ...w.tags, ...w.stack].join(' ').toLowerCase().includes(q),
    );
    if (!matched.length) {
      return { lines: [{ kind: 'muted', text: `grep: 未命中包含 "${keyword}" 的作品。` }] };
    }
    return {
      lines: [
        { kind: 'success', text: `命中 ${matched.length} 个与 "${keyword}" 相关的作品（点击打开）：` },
        ...matched.map((w) => ({
          kind: 'work-row' as const,
          text: `${w.name} — ${w.summary}`,
          badge: CATEGORY_MAP[w.category].code,
          workId: w.id,
        })),
      ],
    };
  }

  if (cmd === 'open' || cmd === 'cat') {
    const liveFlag = args.includes('--live');
    const query = args.filter((a) => a !== '--live').join(' ');
    if (!query) {
      return { lines: [{ kind: 'error', text: '用法：open <作品名或ID>（例如：open lexiloop 或 open wincleaner）' }] };
    }
    const work = findWork(ctx.works, query);
    if (!work) {
      return { lines: [{ kind: 'error', text: `未找到作品 "${query}"，输入 ls 查看全部作品 ID。` }] };
    }
    if (liveFlag && work.url) {
      window.open(work.url, '_blank', 'noopener,noreferrer');
      return {
        lines: [{ kind: 'success', text: `↗ 已在新标签页打开 ${work.name} (${work.url})` }],
      };
    }
    ctx.openWork(work);
    return {
      lines: [{ kind: 'success', text: `✓ 已打开作品规格抽屉：${work.name}` }],
      close: true,
    };
  }

  if (cmd === 'theme') {
    const target = (args[0] ?? 'toggle').toLowerCase();
    if (target === 'dark' || target === 'light') {
      ctx.setTheme(target);
      return {
        lines: [
          {
            kind: 'success',
            text: `✓ 主题已切换至：${target === 'dark' ? '暗夜石墨碳黑 (Obsidian Dark)' : '工程制图暖白 (Drafting Ivory)'}`,
          },
        ],
      };
    }
    ctx.toggleTheme();
    const next = ctx.theme === 'dark' ? 'light' : 'dark';
    return {
      lines: [
        {
          kind: 'success',
          text: `✓ 主题已切换至：${next === 'dark' ? '暗夜石墨碳黑 (Obsidian Dark)' : '工程制图暖白 (Drafting Ivory)'}`,
        },
      ],
    };
  }

  if (cmd === 'whoami' || cmd === 'about') {
    return {
      lines: [
        { kind: 'accent', text: `${ctx.site.name} (${ctx.site.role})` },
        { kind: 'text', text: ctx.site.headline },
        { kind: 'muted', text: `GitHub: ${ctx.site.github} · X: ${ctx.site.x} · Blog: ${ctx.site.blog}` },
      ],
    };
  }

  if (cmd === 'motto') {
    return {
      lines: [
        { kind: 'accent', text: `“${ctx.site.motto}”` },
        { kind: 'muted', text: `—— ${ctx.site.mottoSource}` },
      ],
    };
  }

  if (cmd === 'neofetch') {
    const vp = typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '1440x900';
    return {
      lines: [
        { kind: 'accent', text: '       /\\          baili@bailicode-workbench' },
        { kind: 'accent', text: '      /  \\         ----------------------------' },
        { kind: 'code', text: `     / /\\ \\        OS:      Baili Portfolio OS v2.0` },
        { kind: 'code', text: `    / /  \\ \\       Stack:   Kubernetes · Go · Wails · Vue 3` },
        { kind: 'code', text: `   /_/____\\_\\      Works:   ${ctx.works.length} archived (${ctx.works.filter((w) => w.featured).length} interactive live modules)` },
        { kind: 'code', text: `  ============     Theme:   ${ctx.theme === 'dark' ? 'Anodized Obsidian Dark' : 'Drafting Paper Ivory'}` },
        { kind: 'code', text: `                   Display: ${vp} · Signal Orange #FF541F` },
        { kind: 'muted', text: `                   Motto:   ${ctx.site.motto}` },
      ],
    };
  }

  if (cmd === 'sudo') {
    return {
      lines: [
        { kind: 'error', text: `[sudo] password for visitor: ********` },
        { kind: 'accent', text: `permission denied: 百里正在重构世界，但你可以给 GitHub 仓库点个 Star ★` },
      ],
    };
  }

  if (lower.startsWith('rm ') && (lower.includes('-rf') || lower.includes('/'))) {
    return {
      lines: [
        { kind: 'error', text: `⚠ BLOCKED by Kubernetes PodDisruptionBudget (minAvailable: ${ctx.works.length})` },
        { kind: 'muted', text: `别删！这 ${ctx.works.length} 个作品都是用热情一行行敲出来的，已安全拦截。` },
      ],
    };
  }

  if (cmd === 'ping') {
    return {
      lines: [
        { kind: 'code', text: 'PING bailicode.com (127.0.0.1): 56 data bytes' },
        { kind: 'success', text: '64 bytes from baili-edge: icmp_seq=0 ttl=64 time=0.42 ms' },
        { kind: 'success', text: '64 bytes from baili-edge: icmp_seq=1 ttl=64 time=0.38 ms — 工程手感极佳' },
      ],
    };
  }

  if (cmd === 'coffee') {
    return {
      lines: [
        { kind: 'accent', text: '☕ Brewing single-origin pour-over...' },
        { kind: 'text', text: '状态：咖啡因充足，适合写 Go 并发、调 Kubernetes 网络，或者重构一个 5MB 工具。' },
      ],
    };
  }

  if (cmd === 'vim' || cmd === 'vi') {
    return {
      lines: [
        { kind: 'accent', text: '-- INSERT --  (欢迎来到 Vim！别慌，输入 :q! 或按 ESC 就能逃出来)' },
      ],
    };
  }

  if (cmd === 'konami') {
    return {
      lines: [
        { kind: 'accent', text: '★ KONAMI CODE DETECTED // SWISS PRECISION SELF-TEST' },
        { kind: 'success', text: '  [OK] Kubernetes control-plane intuition ....... 99.98%' },
        { kind: 'success', text: '  [OK] Go goroutine leak detector ............... 0 leaks' },
        { kind: 'success', text: '  [OK] 5MB native binary obsession .............. ACTIVE' },
        { kind: 'muted', text: '  恭喜解锁隐藏彩蛋！感谢你如此认真地探索百里的作品集。' },
      ],
    };
  }

  return {
    lines: [
      { kind: 'error', text: `zsh: command not found: ${cmd}` },
      { kind: 'muted', text: '输入 help 查看支持的命令，或直接点击下方快捷命令标签。' },
    ],
  };
}

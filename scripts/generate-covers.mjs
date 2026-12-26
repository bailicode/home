import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const WORKS_YAML = path.join(ROOT, 'src', 'data', 'works.yaml');
const OUT_DARK = path.join(ROOT, 'public', 'covers');
const OUT_LIGHT = path.join(OUT_DARK, 'light');

const THEMES = {
  dark: {
    bgStart: '#14171e',
    bgEnd: '#0d0f14',
    panel: '#1a1e27',
    panelAlt: '#11141b',
    ink: '#efede6',
    inkMuted: '#8e94a0',
    dot: 'rgba(255,255,255,0.05)',
    hair: 'rgba(255,255,255,0.11)',
    hairStrong: 'rgba(255,255,255,0.22)',
    accents: {
      'cloud-native': { main: '#ff541f', soft: 'rgba(255,84,31,0.16)' },
      desktop: { main: '#38bdf8', soft: 'rgba(56,189,248,0.15)' },
      'web-tools': { main: '#34d399', soft: 'rgba(52,211,153,0.15)' },
      writing: { main: '#f59e0b', soft: 'rgba(245,158,11,0.15)' },
    },
  },
  light: {
    bgStart: '#f2eee5',
    bgEnd: '#e7e1d4',
    panel: '#f8f6f0',
    panelAlt: '#eae4d8',
    ink: '#181b21',
    inkMuted: '#5b606a',
    dot: 'rgba(24,27,33,0.06)',
    hair: 'rgba(24,27,33,0.14)',
    hairStrong: 'rgba(24,27,33,0.26)',
    accents: {
      'cloud-native': { main: '#d94111', soft: 'rgba(217,65,17,0.12)' },
      desktop: { main: '#1d5d8f', soft: 'rgba(29,93,143,0.11)' },
      'web-tools': { main: '#157a5b', soft: 'rgba(21,122,91,0.11)' },
      writing: { main: '#9a5b13', soft: 'rgba(154,91,19,0.11)' },
    },
  },
};

const LABELS = {
  'baili-desk': 'BAILIDESK',
  'bailicode-skill': 'BAILICODE-SKILL',
  k1s: 'K1S CLI',
  wincleaner: 'WINCLEANER',
  lexiloop: 'LEXILOOP',
  picslim: 'PICSLIM',
  'lan-beam': 'LANBEAM',
  'baili-logo-skill': 'BAILI-LOGO-SKILL',
  hub: 'BAILI HUB',
  'baili-play': 'BAILI PLAY',
  'hugo-theme-songke': 'SONGKE THEME',
  blog: 'TECH BLOG',
  'voxel-craft': 'VOXEL-CRAFT',
  'iron-ashes-train': 'IRON ASHES',
  yearweave: 'YEARWEAVE',
  'k8snet-checker': 'K8SNET CHECKER',
  'go-mygen': 'GO-MYGEN',
  'github-webhook': 'GITHUB WEBHOOK',
  'margin-of-safety': 'MARGIN OF SAFETY',
  'muse-player': 'MUSE-PLAYER',
  linkpick: 'LINKPICK',
  zipic: 'ZIPIC',
  'kong-htop': 'KONG-HTOP',
  'algo-notes': 'GO ALGO NOTES',
};

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function isoCube(cx, cy, r, fillTop, fillLeft, fillRight, stroke, sw = 2) {
  const dx = Math.round(r * 0.866 * 10) / 10;
  const dy = Math.round(r * 0.5 * 10) / 10;
  const top = `M${cx} ${cy - r} L${cx + dx} ${cy - dy} L${cx} ${cy} L${cx - dx} ${cy - dy} Z`;
  const left = `M${cx - dx} ${cy - dy} L${cx} ${cy} L${cx} ${cy + r} L${cx - dx} ${cy + dy} Z`;
  const right = `M${cx + dx} ${cy - dy} L${cx + dx} ${cy + dy} L${cx} ${cy + r} L${cx} ${cy} Z`;
  return `
    <path d="${top}" fill="${fillTop}" stroke="${stroke}" stroke-width="${sw}" />
    <path d="${left}" fill="${fillLeft}" stroke="${stroke}" stroke-width="${sw}" />
    <path d="${right}" fill="${fillRight}" stroke="${stroke}" stroke-width="${sw}" />
  `;
}

// Each motif sits cleanly inside x ∈ [170, 470], y ∈ [76, 304].
const MOTIFS = {
  // 01: Modular workbench frame (left rail + 2x2 tiles + slim control bar)
  'baili-desk': (t, a) => `
    <rect x="190" y="92" width="260" height="190" rx="14" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="238" y1="92" x2="238" y2="252" stroke="${t.hairStrong}" stroke-width="1.4" />
    <line x1="190" y1="252" x2="450" y2="252" stroke="${t.hairStrong}" stroke-width="1.4" />
    <circle cx="214" cy="122" r="5" fill="${a.main}" />
    <line x1="206" y1="146" x2="222" y2="146" stroke="${t.inkMuted}" stroke-width="2" />
    <line x1="206" y1="168" x2="222" y2="168" stroke="${t.inkMuted}" stroke-width="2" />
    <line x1="206" y1="190" x2="222" y2="190" stroke="${t.inkMuted}" stroke-width="2" />
    <line x1="206" y1="212" x2="222" y2="212" stroke="${t.inkMuted}" stroke-width="2" />
    <rect x="256" y="110" width="84" height="58" rx="8" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
    <circle cx="274" cy="128" r="4" fill="${a.main}" />
    <line x1="270" y1="148" x2="324" y2="148" stroke="${a.main}" stroke-width="2" />
    <rect x="352" y="110" width="80" height="58" rx="8" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.6" />
    <polyline points="366,152 380,140 392,146 410,126 420,132" fill="none" stroke="${t.ink}" stroke-width="1.8" />
    <rect x="256" y="180" width="84" height="56" rx="8" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.6" />
    <line x1="270" y1="199" x2="324" y2="199" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="270" y1="215" x2="308" y2="215" stroke="${t.hairStrong}" stroke-width="1.8" />
    <rect x="352" y="180" width="80" height="56" rx="8" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.6" />
    <circle cx="378" cy="208" r="11" fill="none" stroke="${t.ink}" stroke-width="1.8" />
    <line x1="398" y1="201" x2="418" y2="201" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="398" y1="215" x2="414" y2="215" stroke="${t.hairStrong}" stroke-width="1.8" />
    <circle cx="214" cy="267" r="4" fill="${t.inkMuted}" />
    <line x1="256" y1="267" x2="352" y2="267" stroke="${t.hairStrong}" stroke-width="2" />
    <line x1="256" y1="267" x2="302" y2="267" stroke="${a.main}" stroke-width="2.4" />
    <rect x="412" y="262" width="20" height="10" rx="5" fill="${t.hair}" stroke="${t.inkMuted}" stroke-width="1.2" />
  `,

  // 02: 8-node closed orbital skill workflow ring
  'bailicode-skill': (t, a) => {
    const cx = 320;
    const cy = 190;
    const R = 78;
    const spokes = [];
    const nodes = [];
    for (let i = 0; i < 7; i += 1) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 7;
      const nx = Math.round((cx + Math.cos(ang) * R) * 10) / 10;
      const ny = Math.round((cy + Math.sin(ang) * R) * 10) / 10;
      spokes.push(`<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${t.hairStrong}" stroke-width="1.2" stroke-dasharray="3 4" />`);
      const isAccent = i === 0 || i === 3;
      nodes.push(
        `<circle cx="${nx}" cy="${ny}" r="${isAccent ? 12 : 9.5}" fill="${isAccent ? a.soft : t.panel}" stroke="${isAccent ? a.main : t.ink}" stroke-width="2" />`,
      );
      if (isAccent) {
        nodes.push(`<circle cx="${nx}" cy="${ny}" r="3.5" fill="${a.main}" />`);
      }
    }
    return `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.hairStrong}" stroke-width="1.5" />
      <circle cx="${cx}" cy="${cy}" r="${R + 18}" fill="none" stroke="${t.hair}" stroke-width="1.2" stroke-dasharray="4 6" />
      ${spokes.join('\n      ')}
      <circle cx="${cx}" cy="${cy}" r="22" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
      <circle cx="${cx}" cy="${cy}" r="11" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
      <circle cx="${cx}" cy="${cy}" r="4" fill="${a.main}" />
      ${nodes.join('\n      ')}
    `;
  },

  // 03: Isometric hexagon K8s prism + CLI command compression
  k1s: (t, a) => `
    <polygon points="320,88 378,121 378,187 320,220 262,187 262,121" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <polygon points="320,108 360,131 360,177 320,200 280,177 280,131" fill="none" stroke="${t.hairStrong}" stroke-width="1.3" stroke-dasharray="4 4" />
    <line x1="320" y1="88" x2="320" y2="154" stroke="${t.hairStrong}" stroke-width="1.4" />
    <line x1="262" y1="121" x2="320" y2="154" stroke="${t.hairStrong}" stroke-width="1.4" />
    <line x1="378" y1="121" x2="320" y2="154" stroke="${t.hairStrong}" stroke-width="1.4" />
    <line x1="320" y1="154" x2="320" y2="220" stroke="${a.main}" stroke-width="2.2" />
    <circle cx="320" cy="154" r="7" fill="${a.main}" />
    <circle cx="320" cy="88" r="3.5" fill="${t.ink}" />
    <circle cx="378" cy="121" r="3.5" fill="${t.ink}" />
    <circle cx="262" cy="121" r="3.5" fill="${t.ink}" />
    <rect x="206" y="242" width="228" height="16" rx="8" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.4" />
    <line x1="224" y1="250" x2="416" y2="250" stroke="${t.inkMuted}" stroke-width="2" stroke-dasharray="18 8 34 8 24 8 42 8" />
    <polyline points="242,272 248,278 242,284" fill="none" stroke="${a.main}" stroke-width="2.2" />
    <line x1="254" y1="285" x2="263" y2="285" stroke="${a.main}" stroke-width="2.2" />
    <rect x="276" y="271" width="120" height="16" rx="8" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
    <line x1="294" y1="279" x2="378" y2="279" stroke="${a.main}" stroke-width="2.2" />
    <polyline points="314,261 320,267 326,261" fill="none" stroke="${t.inkMuted}" stroke-width="1.6" />
  `,

  // 04: Braun-inspired 270° precision dial gauge + accent sweep + needle
  wincleaner: (t, a) => {
    const cx = 320;
    const cy = 196;
    const ticks = [];
    for (let i = 0; i <= 18; i += 1) {
      const deg = 135 + i * 15;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 3 === 0;
      const r1 = isMajor ? 74 : 79;
      const r2 = 88;
      const x1 = Math.round((cx + Math.cos(rad) * r1) * 10) / 10;
      const y1 = Math.round((cy + Math.sin(rad) * r1) * 10) / 10;
      const x2 = Math.round((cx + Math.cos(rad) * r2) * 10) / 10;
      const y2 = Math.round((cy + Math.sin(rad) * r2) * 10) / 10;
      const isAccentTick = i <= 6;
      ticks.push(
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isAccentTick ? a.main : t.inkMuted}" stroke-width="${isMajor ? 2.2 : 1.3}" />`,
      );
    }
    return `
      <circle cx="${cx}" cy="${cy}" r="102" fill="${t.panel}" stroke="${t.hairStrong}" stroke-width="1.6" />
      <path d="M 258 258 A 88 88 0 1 1 382 258" fill="none" stroke="${t.hair}" stroke-width="10" />
      <path d="M 258 258 A 88 88 0 0 1 258 134" fill="none" stroke="${a.main}" stroke-width="10" stroke-opacity="0.9" />
      ${ticks.join('\n      ')}
      <circle cx="${cx}" cy="${cy}" r="42" fill="${t.panelAlt}" stroke="${t.hair}" stroke-width="1.4" />
      <line x1="${cx}" y1="${cy}" x2="274" y2="162" stroke="${t.ink}" stroke-width="3" />
      <line x1="${cx}" y1="${cy}" x2="334" y2="207" stroke="${a.main}" stroke-width="2.2" />
      <circle cx="${cx}" cy="${cy}" r="9" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
      <circle cx="${cx}" cy="${cy}" r="3.5" fill="${a.main}" />
      <line x1="296" y1="268" x2="344" y2="268" stroke="${a.main}" stroke-width="2.4" />
    `;
  },

  // 05: Two overlapping word cards + loop arrows + minimal soundwave arcs
  lexiloop: (t, a) => `
    <rect x="206" y="108" width="140" height="106" rx="12" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.6" />
    <line x1="228" y1="138" x2="294" y2="138" stroke="${t.inkMuted}" stroke-width="2" />
    <line x1="228" y1="158" x2="272" y2="158" stroke="${t.hairStrong}" stroke-width="1.6" />
    <rect x="256" y="142" width="150" height="114" rx="12" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="278" y="164" width="38" height="10" rx="5" fill="${a.soft}" stroke="${a.main}" stroke-width="1.5" />
    <line x1="278" y1="196" x2="378" y2="196" stroke="${t.ink}" stroke-width="2.4" />
    <line x1="278" y1="218" x2="346" y2="218" stroke="${t.inkMuted}" stroke-width="1.8" />
    <path d="M 358 112 A 54 54 0 0 1 428 158" fill="none" stroke="${a.main}" stroke-width="2" />
    <polyline points="421,150 429,160 436,149" fill="none" stroke="${a.main}" stroke-width="2" />
    <path d="M 276 276 A 58 58 0 0 1 206 232" fill="none" stroke="${t.inkMuted}" stroke-width="1.8" />
    <polyline points="200,242 206,230 214,240" fill="none" stroke="${t.inkMuted}" stroke-width="1.8" />
    <path d="M 432 186 A 20 20 0 0 1 432 214" fill="none" stroke="${a.main}" stroke-width="2" />
    <path d="M 442 178 A 32 32 0 0 1 442 222" fill="none" stroke="${a.main}" stroke-width="1.6" stroke-opacity="0.7" />
    <path d="M 452 170 A 44 44 0 0 1 452 230" fill="none" stroke="${a.main}" stroke-width="1.3" stroke-opacity="0.45" />
  `,

  // 06: Minimal landscape frame split by vertical before/after slider
  picslim: (t, a) => `
    <defs>
      <clipPath id="ps-left"><rect x="196" y="106" width="124" height="170" /></clipPath>
      <clipPath id="ps-right"><rect x="320" y="106" width="124" height="170" /></clipPath>
    </defs>
    <rect x="196" y="106" width="248" height="170" rx="14" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <g clip-path="url(#ps-left)">
      <circle cx="256" cy="154" r="18" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
      <path d="M 196 254 L 246 196 L 288 238 L 320 206 L 320 276 L 196 276 Z" fill="${t.panelAlt}" stroke="${t.ink}" stroke-width="2" />
    </g>
    <g clip-path="url(#ps-right)">
      <path d="M 320 134 H 444 M 320 162 H 444 M 320 190 H 444 M 320 218 H 444 M 320 246 H 444" stroke="${t.hair}" stroke-width="1" />
      <path d="M 348 106 V 276 M 376 106 V 276 M 404 106 V 276 M 432 106 V 276" stroke="${t.hair}" stroke-width="1" />
      <path d="M 320 206 L 368 164 L 444 252" fill="none" stroke="${t.inkMuted}" stroke-width="2" stroke-dasharray="5 5" />
    </g>
    <line x1="320" y1="88" x2="320" y2="294" stroke="${a.main}" stroke-width="2.4" />
    <circle cx="320" cy="191" r="17" fill="${t.panel}" stroke="${a.main}" stroke-width="2.2" />
    <polyline points="315,186 309,191 315,196" fill="none" stroke="${a.main}" stroke-width="2" />
    <polyline points="325,186 331,191 325,196" fill="none" stroke="${a.main}" stroke-width="2" />
  `,

  // 07: Desktop screen <-> Phone with concentric LAN wave arcs + 3x3 QR grid
  'lan-beam': (t, a) => `
    <rect x="184" y="130" width="96" height="68" rx="8" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="212" y1="212" x2="252" y2="212" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="232" y1="198" x2="232" y2="212" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="198" y="144" width="68" height="40" rx="4" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.2" />
    <rect x="394" y="122" width="58" height="94" rx="10" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="404" y="134" width="38" height="60" rx="4" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.2" />
    <circle cx="423" cy="206" r="3" fill="${t.inkMuted}" />
    <path d="M 304 148 A 28 28 0 0 0 304 192" fill="none" stroke="${a.main}" stroke-width="2" />
    <path d="M 368 148 A 28 28 0 0 1 368 192" fill="none" stroke="${a.main}" stroke-width="2" />
    <path d="M 294 136 A 44 44 0 0 0 294 204" fill="none" stroke="${a.main}" stroke-width="1.5" stroke-opacity="0.55" />
    <path d="M 378 136 A 44 44 0 0 1 378 204" fill="none" stroke="${a.main}" stroke-width="1.5" stroke-opacity="0.55" />
    <rect x="314" y="148" width="44" height="44" rx="6" fill="${t.panel}" stroke="${t.ink}" stroke-width="1.8" />
    <rect x="322" y="156" width="8" height="8" rx="1.5" fill="${t.ink}" />
    <rect x="332" y="156" width="8" height="8" rx="1.5" fill="${a.main}" />
    <rect x="342" y="156" width="8" height="8" rx="1.5" fill="${t.ink}" />
    <rect x="322" y="166" width="8" height="8" rx="1.5" fill="${a.main}" />
    <rect x="342" y="166" width="8" height="8" rx="1.5" fill="${t.ink}" />
    <rect x="322" y="176" width="8" height="8" rx="1.5" fill="${t.ink}" />
    <rect x="332" y="176" width="8" height="8" rx="1.5" fill="${t.ink}" />
    <rect x="342" y="176" width="8" height="8" rx="1.5" fill="${a.main}" />
    <line x1="252" y1="256" x2="394" y2="256" stroke="${t.hairStrong}" stroke-width="1.4" stroke-dasharray="4 4" />
    <circle cx="323" cy="256" r="4" fill="${a.main}" />
  `,

  // 08: 160x160 Swiss construction grid + authentic Baili dual-hook emblem
  'baili-logo-skill': (t, a) => `
    <g transform="translate(230 100) scale(1.125)">
      <rect x="0" y="0" width="160" height="160" rx="22" fill="${t.panel}" stroke="${t.hairStrong}" stroke-width="1.5" />
      <line x1="0" y1="80" x2="160" y2="80" stroke="${t.hair}" stroke-width="1" stroke-dasharray="3 3" />
      <line x1="80" y1="0" x2="80" y2="160" stroke="${t.hair}" stroke-width="1" stroke-dasharray="3 3" />
      <line x1="12" y1="12" x2="148" y2="148" stroke="${t.hair}" stroke-width="0.9" />
      <line x1="148" y1="12" x2="12" y2="148" stroke="${t.hair}" stroke-width="0.9" />
      <circle cx="80" cy="80" r="62" fill="none" stroke="${t.hair}" stroke-width="1" />
      <circle cx="80" cy="80" r="34" fill="none" stroke="${t.hairStrong}" stroke-width="1" stroke-dasharray="2 3" />
      <g transform="translate(80 80) scale(0.78) translate(-80 -80)">
        <path fill="${t.ink}" d="M 30 92 A 4 4 0 0 1 26 88 L 26 60 A 34 34 0 0 1 60 26 L 130 26 A 4 4 0 0 1 134 30 L 134 46 A 4 4 0 0 1 130 50 L 60 50 A 10 10 0 0 0 50 60 L 50 88 A 4 4 0 0 1 46 92 Z" />
        <path fill="${t.ink}" d="M 130 68 A 4 4 0 0 1 134 72 L 134 100 A 34 34 0 0 1 100 134 L 30 134 A 4 4 0 0 1 26 130 L 26 114 A 4 4 0 0 1 30 110 L 100 110 A 10 10 0 0 0 110 100 L 110 72 A 4 4 0 0 1 114 68 Z" />
        <circle fill="${a.main}" cx="80" cy="80" r="14" />
      </g>
    </g>
    <path d="M 206 100 H 218 M 212 94 V 106" stroke="${a.main}" stroke-width="1.6" />
    <path d="M 422 280 H 434 M 428 274 V 286" stroke="${a.main}" stroke-width="1.6" />
  `,

  // 09: 3x2 index card matrix + filter bar with top-left pinned accent card
  hub: (t, a) => {
    const cards = [];
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const x = 196 + col * 86;
        const y = 144 + row * 72;
        const isLead = row === 0 && col === 0;
        cards.push(`
          <rect x="${x}" y="${y}" width="76" height="60" rx="8" fill="${isLead ? a.soft : t.panel}" stroke="${isLead ? a.main : t.hairStrong}" stroke-width="${isLead ? 2.2 : 1.6}" />
          <circle cx="${x + 14}" cy="${y + 16}" r="3.5" fill="${isLead ? a.main : t.inkMuted}" />
          <line x1="${x + 24}" y1="${y + 16}" x2="${x + 58}" y2="${y + 16}" stroke="${isLead ? a.main : t.ink}" stroke-width="1.8" />
          <line x1="${x + 12}" y1="${y + 34}" x2="${x + 62}" y2="${y + 34}" stroke="${isLead ? a.main : t.hairStrong}" stroke-width="1.5" />
          <line x1="${x + 12}" y1="${y + 46}" x2="${x + 44}" y2="${y + 46}" stroke="${t.hairStrong}" stroke-width="1.5" />
        `);
      }
    }
    return `
      <rect x="196" y="100" width="248" height="28" rx="7" fill="${t.panel}" stroke="${t.ink}" stroke-width="1.8" />
      <rect x="206" y="109" width="44" height="10" rx="5" fill="${a.main}" />
      <rect x="258" y="109" width="36" height="10" rx="5" fill="${t.hair}" />
      <rect x="302" y="109" width="48" height="10" rx="5" fill="${t.hair}" />
      <circle cx="426" cy="114" r="5" fill="none" stroke="${t.inkMuted}" stroke-width="1.6" />
      ${cards.join('')}
    `;
  },

  // 10: Minimal retro handheld arcade console
  'baili-play': (t, a) => `
    <rect x="186" y="114" width="268" height="154" rx="28" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="258" y="132" width="124" height="96" rx="10" fill="${t.panelAlt}" stroke="${t.ink}" stroke-width="1.8" />
    <rect x="278" y="148" width="14" height="14" rx="2" fill="${a.main}" />
    <rect x="296" y="148" width="14" height="14" rx="2" fill="${t.inkMuted}" fill-opacity="0.45" />
    <rect x="314" y="166" width="14" height="14" rx="2" fill="${t.ink}" fill-opacity="0.8" />
    <rect x="332" y="166" width="14" height="14" rx="2" fill="${a.main}" fill-opacity="0.6" />
    <rect x="350" y="184" width="14" height="14" rx="2" fill="${t.inkMuted}" fill-opacity="0.45" />
    <line x1="278" y1="208" x2="314" y2="208" stroke="${a.main}" stroke-width="3.5" />
    <path d="M 218 168 h 12 v 16 h 16 v 12 h -16 v 16 h -12 v -16 h -16 v -12 h 16 z" fill="${t.panelAlt}" stroke="${t.ink}" stroke-width="1.8" />
    <circle cx="408" cy="202" r="10" fill="${a.main}" />
    <circle cx="430" cy="180" r="10" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
    <rect x="296" y="244" width="18" height="6" rx="3" fill="${t.hairStrong}" />
    <rect x="326" y="244" width="18" height="6" rx="3" fill="${t.hairStrong}" />
  `,

  // 11: Song dynasty double-border woodblock page + vermilion seal
  'hugo-theme-songke': (t, a) => `
    <rect x="220" y="92" width="200" height="198" rx="6" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="230" y="102" width="180" height="178" rx="2" fill="none" stroke="${t.ink}" stroke-width="1.2" />
    <line x1="230" y1="126" x2="410" y2="126" stroke="${t.hairStrong}" stroke-width="1.2" />
    <line x1="264" y1="126" x2="264" y2="280" stroke="${t.hair}" stroke-width="1.1" />
    <line x1="298" y1="126" x2="298" y2="280" stroke="${t.hair}" stroke-width="1.1" />
    <line x1="332" y1="126" x2="332" y2="280" stroke="${t.hair}" stroke-width="1.1" />
    <line x1="366" y1="126" x2="366" y2="280" stroke="${t.hair}" stroke-width="1.1" />
    <line x1="388" y1="146" x2="388" y2="206" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="349" y1="146" x2="349" y2="246" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="315" y1="146" x2="315" y2="232" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="281" y1="146" x2="281" y2="254" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="247" y1="146" x2="247" y2="210" stroke="${t.hairStrong}" stroke-width="1.6" />
    <line x1="244" y1="114" x2="322" y2="114" stroke="${t.ink}" stroke-width="1.6" />
    <rect x="372" y="232" width="28" height="28" rx="3" fill="${a.main}" />
    <rect x="378" y="238" width="16" height="16" fill="none" stroke="${t.panel}" stroke-width="1.8" />
    <line x1="386" y1="238" x2="386" y2="254" stroke="${t.panel}" stroke-width="1.5" />
    <line x1="378" y1="246" x2="394" y2="246" stroke="${t.panel}" stroke-width="1.5" />
  `,

  // 12: Open tech journal double spread + braces + bookmark ribbon
  blog: (t, a) => `
    <path d="M 192 108 H 302 Q 320 108 320 124 V 268 Q 320 256 302 256 H 192 Z" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <path d="M 448 108 H 338 Q 320 108 320 124 V 268 Q 320 256 338 256 H 448 Z" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="214" y1="138" x2="296" y2="138" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="214" y1="162" x2="292" y2="162" stroke="${t.inkMuted}" stroke-width="1.7" />
    <line x1="214" y1="180" x2="286" y2="180" stroke="${t.inkMuted}" stroke-width="1.7" />
    <line x1="214" y1="198" x2="296" y2="198" stroke="${t.hairStrong}" stroke-width="1.7" />
    <line x1="214" y1="216" x2="274" y2="216" stroke="${t.hairStrong}" stroke-width="1.7" />
    <path d="M 366 150 C 354 150 356 172 346 180 C 356 188 354 210 366 210" fill="none" stroke="${a.main}" stroke-width="3" />
    <path d="M 402 150 C 414 150 412 172 422 180 C 412 188 414 210 402 210" fill="none" stroke="${a.main}" stroke-width="3" />
    <circle cx="384" cy="180" r="4" fill="${t.ink}" />
    <path d="M 314 108 V 288 L 320 280 L 326 288 V 108" fill="${a.main}" stroke="${a.main}" stroke-width="1" />
  `,

  // 13: Isometric 3D voxel cube cluster with floating accent cube
  'voxel-craft': (t, a) => `
    ${isoCube(274, 218, 34, t.panel, t.panelAlt, t.hair, t.ink, 1.8)}
    ${isoCube(334, 252, 34, t.panel, t.panelAlt, t.hair, t.ink, 1.8)}
    ${isoCube(366, 218, 34, t.panel, t.panelAlt, t.hair, t.ink, 1.8)}
    ${isoCube(304, 184, 34, t.panel, t.panelAlt, t.hair, t.ink, 2)}
    ${isoCube(336, 128, 30, a.soft, a.main, t.panelAlt, a.main, 2.2)}
    <line x1="336" y1="164" x2="336" y2="176" stroke="${a.main}" stroke-width="1.5" stroke-dasharray="2 3" />
  `,

  // 14: S-curved railway + 3 articulated train cars + forward radar arc
  'iron-ashes-train': (t, a) => `
    <path d="M 186 244 C 248 244 264 148 334 148 C 392 148 414 176 454 176" fill="none" stroke="${t.hairStrong}" stroke-width="12" />
    <path d="M 186 244 C 248 244 264 148 334 148 C 392 148 414 176 454 176" fill="none" stroke="${t.ink}" stroke-width="2" stroke-dasharray="6 10" />
    <rect x="206" y="216" width="44" height="22" rx="4" transform="rotate(-14 228 227)" fill="${t.panel}" stroke="${t.ink}" stroke-width="2" />
    <rect x="258" y="182" width="44" height="22" rx="4" transform="rotate(-38 280 193)" fill="${t.panel}" stroke="${t.ink}" stroke-width="2" />
    <rect x="314" y="138" width="52" height="24" rx="5" fill="${a.soft}" stroke="${a.main}" stroke-width="2.2" />
    <circle cx="352" cy="150" r="3.5" fill="${a.main}" />
    <path d="M 378 134 L 444 110 A 70 70 0 0 1 444 178 L 378 156 Z" fill="${a.soft}" fill-opacity="0.45" stroke="none" />
    <path d="M 416 122 A 44 44 0 0 1 416 168" fill="none" stroke="${a.main}" stroke-width="1.6" stroke-dasharray="3 4" />
    <path d="M 438 112 A 66 66 0 0 1 438 178" fill="none" stroke="${a.main}" stroke-width="1.4" stroke-opacity="0.6" />
    <line x1="204" y1="274" x2="436" y2="274" stroke="${t.hair}" stroke-width="1.4" />
  `,

  // 15: 12x5 annual contribution heatmap matrix + baseline weave
  yearweave: (t, a) => {
    const cells = [];
    const pattern = [
      [1, 2, 0, 1, 3, 2, 1, 0, 2, 4, 2, 1],
      [0, 3, 2, 1, 2, 4, 3, 1, 1, 2, 3, 2],
      [2, 1, 4, 2, 1, 2, 4, 3, 2, 1, 2, 0],
      [1, 2, 2, 3, 0, 1, 2, 2, 4, 3, 1, 2],
      [0, 1, 1, 2, 2, 3, 1, 0, 2, 2, 4, 1],
    ];
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 12; c += 1) {
        const level = pattern[r][c];
        const x = 198 + c * 21;
        const y = 118 + r * 24;
        const fill =
          level === 4 ? a.main : level === 3 ? a.soft : level === 2 ? t.hairStrong : level === 1 ? t.hair : t.panelAlt;
        const stroke = level >= 3 ? a.main : t.hair;
        cells.push(`<rect x="${x}" y="${y}" width="15" height="17" rx="3.5" fill="${fill}" stroke="${stroke}" stroke-width="${level === 4 ? 1.4 : 0.9}" />`);
      }
    }
    return `
      <rect x="184" y="102" width="272" height="148" rx="12" fill="${t.panel}" stroke="${t.ink}" stroke-width="2" />
      ${cells.join('\n      ')}
      <line x1="198" y1="268" x2="442" y2="268" stroke="${t.hairStrong}" stroke-width="1.5" />
      <line x1="252" y1="268" x2="368" y2="268" stroke="${a.main}" stroke-width="2.4" />
      <circle cx="252" cy="268" r="3" fill="${a.main}" />
      <circle cx="368" cy="268" r="3" fill="${a.main}" />
    `;
  },

  // 16: Pentagon distributed mesh topology + active probe pulse
  'k8snet-checker': (t, a) => {
    const cx = 320;
    const cy = 192;
    const R = 82;
    const pts = [];
    for (let i = 0; i < 5; i += 1) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      pts.push([Math.round((cx + Math.cos(ang) * R) * 10) / 10, Math.round((cy + Math.sin(ang) * R) * 10) / 10]);
    }
    const edges = [];
    for (let i = 0; i < 5; i += 1) {
      for (let j = i + 1; j < 5; j += 1) {
        const active = (i === 0 && j === 2) || (i === 2 && j === 4);
        if (!active) {
          edges.push(`<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="${t.hairStrong}" stroke-width="1.3" />`);
        }
      }
    }
    return `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.hair}" stroke-width="1.2" stroke-dasharray="4 5" />
      ${edges.join('\n      ')}
      <line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[2][0]}" y2="${pts[2][1]}" stroke="${a.main}" stroke-width="2.4" />
      <line x1="${pts[2][0]}" y1="${pts[2][1]}" x2="${pts[4][0]}" y2="${pts[4][1]}" stroke="${a.main}" stroke-width="2.4" />
      <circle cx="${pts[2][0]}" cy="${pts[2][1]}" r="22" fill="none" stroke="${a.main}" stroke-width="1.4" stroke-opacity="0.45" />
      ${pts
        .map(([x, y], i) => {
          const isHot = i === 0 || i === 2 || i === 4;
          return `<circle cx="${x}" cy="${y}" r="${isHot ? 10 : 8}" fill="${t.panel}" stroke="${isHot ? a.main : t.ink}" stroke-width="2.2" />${isHot ? `<circle cx="${x}" cy="${y}" r="3.2" fill="${a.main}" />` : ''}`;
        })
        .join('\n      ')}
    `;
  },

  // 17: Database cylinder -> arrow -> generated code/schema card
  'go-mygen': (t, a) => `
    <path d="M 200 144 V 230 A 40 14 0 0 0 280 230 V 144" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <ellipse cx="240" cy="144" rx="40" ry="14" fill="${t.panelAlt}" stroke="${t.ink}" stroke-width="2.2" />
    <path d="M 200 173 A 40 14 0 0 0 280 173" fill="none" stroke="${t.hairStrong}" stroke-width="1.6" />
    <path d="M 200 202 A 40 14 0 0 0 280 202" fill="none" stroke="${t.hairStrong}" stroke-width="1.6" />
    <line x1="296" y1="188" x2="340" y2="188" stroke="${a.main}" stroke-width="2.4" />
    <polyline points="330,178 342,188 330,198" fill="none" stroke="${a.main}" stroke-width="2.4" />
    <rect x="354" y="120" width="90" height="136" rx="10" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="368" y="138" width="62" height="12" rx="4" fill="${a.soft}" stroke="${a.main}" stroke-width="1.6" />
    <line x1="368" y1="168" x2="430" y2="168" stroke="${t.ink}" stroke-width="2" />
    <line x1="368" y1="188" x2="418" y2="188" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="368" y1="208" x2="426" y2="208" stroke="${t.inkMuted}" stroke-width="1.8" />
    <line x1="368" y1="228" x2="404" y2="228" stroke="${t.hairStrong}" stroke-width="1.8" />
  `,

  // 18: Webhook trigger -> 3-slot async FIFO queue -> HTTP 200 badge
  'github-webhook': (t, a) => `
    <circle cx="212" cy="190" r="18" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <circle cx="212" cy="190" r="6" fill="${a.main}" />
    <line x1="230" y1="190" x2="258" y2="190" stroke="${a.main}" stroke-width="2.2" />
    <rect x="262" y="164" width="108" height="52" rx="10" fill="${t.panel}" stroke="${t.ink}" stroke-width="2" />
    <rect x="272" y="176" width="24" height="28" rx="4" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.5" />
    <rect x="304" y="176" width="24" height="28" rx="4" fill="${a.soft}" stroke="${a.main}" stroke-width="1.6" />
    <rect x="336" y="176" width="24" height="28" rx="4" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.5" />
    <line x1="370" y1="190" x2="394" y2="190" stroke="${a.main}" stroke-width="2.2" />
    <rect x="396" y="170" width="54" height="40" rx="20" fill="${a.soft}" stroke="${a.main}" stroke-width="2.2" />
    <text x="423" y="195" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="13" font-weight="700" fill="${a.main}">200</text>
    <path d="M 212 152 Q 320 112 423 152" fill="none" stroke="${t.hairStrong}" stroke-width="1.3" stroke-dasharray="4 5" />
  `,

  // 19: Vault shield + margin-of-safety threshold + balance bars + keyhole dot
  'margin-of-safety': (t, a) => `
    <path d="M 320 96 L 404 126 V 192 C 404 242 364 276 320 292 C 276 276 236 242 236 192 V 126 Z" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="252" y1="186" x2="388" y2="186" stroke="${a.main}" stroke-width="2" stroke-dasharray="5 4" />
    <rect x="272" y="168" width="20" height="62" rx="3" fill="${t.panelAlt}" stroke="${t.inkMuted}" stroke-width="1.6" />
    <rect x="310" y="148" width="20" height="82" rx="3" fill="${a.soft}" stroke="${a.main}" stroke-width="1.8" />
    <rect x="348" y="176" width="20" height="54" rx="3" fill="${t.panelAlt}" stroke="${t.inkMuted}" stroke-width="1.6" />
    <circle cx="320" cy="248" r="6" fill="${t.ink}" />
    <line x1="320" y1="254" x2="320" y2="266" stroke="${t.ink}" stroke-width="2.4" />
  `,

  // 20: Vinyl radial disc + symmetric equalizer spectrum bars
  'muse-player': (t, a) => {
    const leftBars = [22, 42, 62, 34];
    const rightBars = [34, 62, 42, 22];
    const bars = [];
    leftBars.forEach((h, idx) => {
      const x = 188 + idx * 14;
      const y = 190 - h / 2;
      bars.push(`<rect x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="${idx === 2 ? a.main : t.inkMuted}" />`);
    });
    rightBars.forEach((h, idx) => {
      const x = 404 + idx * 14;
      const y = 190 - h / 2;
      bars.push(`<rect x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="${idx === 1 ? a.main : t.inkMuted}" />`);
    });
    return `
      <circle cx="320" cy="190" r="76" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
      <circle cx="320" cy="190" r="56" fill="none" stroke="${t.hairStrong}" stroke-width="1.4" />
      <circle cx="320" cy="190" r="38" fill="none" stroke="${t.hair}" stroke-width="1.2" stroke-dasharray="6 5" />
      <circle cx="320" cy="190" r="22" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
      <circle cx="320" cy="190" r="6" fill="${a.main}" />
      ${bars.join('\n      ')}
    `;
  },

  // 21: Bookmark ribbon framing two interlocking geometric chain links
  linkpick: (t, a) => `
    <path d="M 244 96 H 396 V 284 L 320 238 L 244 284 Z" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <rect x="276" y="148" width="52" height="28" rx="14" transform="rotate(-35 302 162)" fill="none" stroke="${t.ink}" stroke-width="3.2" />
    <rect x="312" y="170" width="52" height="28" rx="14" transform="rotate(-35 338 184)" fill="none" stroke="${a.main}" stroke-width="3.2" />
    <line x1="268" y1="118" x2="372" y2="118" stroke="${t.hairStrong}" stroke-width="1.6" />
  `,

  // 22: Image box compressed by symmetric arrows + zipper seam
  zipic: (t, a) => `
    <line x1="320" y1="88" x2="320" y2="122" stroke="${a.main}" stroke-width="2.4" />
    <polyline points="308,112 320,124 332,112" fill="none" stroke="${a.main}" stroke-width="2.4" />
    <line x1="320" y1="292" x2="320" y2="258" stroke="${a.main}" stroke-width="2.4" />
    <polyline points="308,268 320,256 332,268" fill="none" stroke="${a.main}" stroke-width="2.4" />
    <rect x="218" y="138" width="204" height="104" rx="14" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="218" y1="190" x2="422" y2="190" stroke="${t.hairStrong}" stroke-width="1.6" stroke-dasharray="6 6" />
    <rect x="284" y="174" width="72" height="32" rx="8" fill="${a.soft}" stroke="${a.main}" stroke-width="2" />
    <circle cx="302" cy="190" r="4" fill="${a.main}" />
    <circle cx="320" cy="190" r="4" fill="${t.ink}" />
    <circle cx="338" cy="190" r="4" fill="${a.main}" />
    <rect x="238" y="152" width="16" height="12" rx="2" fill="${t.hairStrong}" />
    <rect x="386" y="216" width="16" height="12" rx="2" fill="${t.hairStrong}" />
  `,

  // 23: Three layered frosted glass window cards
  'kong-htop': (t, a) => `
    <rect x="202" y="106" width="192" height="132" rx="12" fill="${t.panelAlt}" stroke="${t.hairStrong}" stroke-width="1.6" opacity="0.72" />
    <rect x="228" y="128" width="192" height="132" rx="12" fill="${t.panel}" fill-opacity="0.86" stroke="${t.inkMuted}" stroke-width="1.8" />
    <rect x="254" y="150" width="192" height="132" rx="12" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <line x1="254" y1="178" x2="446" y2="178" stroke="${t.hairStrong}" stroke-width="1.3" />
    <circle cx="272" cy="164" r="3.2" fill="${a.main}" />
    <circle cx="284" cy="164" r="3.2" fill="${t.inkMuted}" />
    <circle cx="296" cy="164" r="3.2" fill="${t.hairStrong}" />
    <line x1="274" y1="204" x2="404" y2="204" stroke="${t.ink}" stroke-width="2" />
    <line x1="274" y1="226" x2="372" y2="226" stroke="${t.inkMuted}" stroke-width="1.8" />
    <rect x="274" y="246" width="66" height="16" rx="4" fill="${a.soft}" stroke="${a.main}" stroke-width="1.5" />
  `,

  // 24: Balanced binary tree with highlighted shortest root-to-leaf path
  'algo-notes': (t, a) => `
    <line x1="320" y1="112" x2="250" y2="174" stroke="${t.hairStrong}" stroke-width="2" />
    <line x1="320" y1="112" x2="390" y2="174" stroke="${a.main}" stroke-width="2.6" />
    <line x1="250" y1="174" x2="212" y2="246" stroke="${t.hairStrong}" stroke-width="1.8" />
    <line x1="250" y1="174" x2="288" y2="246" stroke="${t.hairStrong}" stroke-width="1.8" />
    <line x1="390" y1="174" x2="352" y2="246" stroke="${a.main}" stroke-width="2.6" />
    <line x1="390" y1="174" x2="428" y2="246" stroke="${t.hairStrong}" stroke-width="1.8" />
    <circle cx="320" cy="112" r="16" fill="${a.soft}" stroke="${a.main}" stroke-width="2.2" />
    <circle cx="320" cy="112" r="5" fill="${a.main}" />
    <circle cx="250" cy="174" r="14" fill="${t.panel}" stroke="${t.ink}" stroke-width="2" />
    <circle cx="390" cy="174" r="14" fill="${a.soft}" stroke="${a.main}" stroke-width="2.2" />
    <circle cx="390" cy="174" r="4.5" fill="${a.main}" />
    <circle cx="212" cy="246" r="12" fill="${t.panel}" stroke="${t.inkMuted}" stroke-width="1.8" />
    <circle cx="288" cy="246" r="12" fill="${t.panel}" stroke="${t.inkMuted}" stroke-width="1.8" />
    <circle cx="352" cy="246" r="12" fill="${a.main}" stroke="${a.main}" stroke-width="2" />
    <circle cx="428" cy="246" r="12" fill="${t.panel}" stroke="${t.inkMuted}" stroke-width="1.8" />
  `,
};

function defaultMotif(t, a) {
  return `
    <circle cx="320" cy="188" r="76" fill="none" stroke="${t.hairStrong}" stroke-width="1.5" stroke-dasharray="5 5" />
    <circle cx="320" cy="188" r="44" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" />
    <circle cx="320" cy="188" r="10" fill="${a.main}" />
    <line x1="210" y1="188" x2="430" y2="188" stroke="${t.hair}" stroke-width="1.4" />
    <line x1="320" y1="98" x2="320" y2="278" stroke="${t.hair}" stroke-width="1.4" />
  `;
}

function renderSvg(work, index, themeKey) {
  const t = THEMES[themeKey];
  const a = t.accents[work.category] ?? t.accents['cloud-native'];
  const num = String(index + 1).padStart(2, '0');
  const slugLabel = LABELS[work.id] ?? work.id.toUpperCase();
  const caption = escapeXml(`${num} // ${slugLabel}`);
  const safeId = work.id.replace(/[^a-z0-9_-]/gi, '');
  const motif = (MOTIFS[work.id] ?? defaultMotif)(t, a);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" role="img" aria-label="${escapeXml(work.name)}">
  <defs>
    <linearGradient id="bg-${themeKey}-${safeId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bgStart}" />
      <stop offset="100%" stop-color="${t.bgEnd}" />
    </linearGradient>
    <pattern id="dot-${themeKey}-${safeId}" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="16" cy="16" r="1.1" fill="${t.dot}" />
    </pattern>
  </defs>
  <rect width="640" height="400" fill="url(#bg-${themeKey}-${safeId})" />
  <rect width="640" height="400" fill="url(#dot-${themeKey}-${safeId})" />
  <g stroke-linecap="round" stroke-linejoin="round">
    ${motif.trim()}
  </g>
  <line x1="240" y1="336" x2="400" y2="336" stroke="${t.hairStrong}" stroke-width="1" />
  <text x="320" y="360" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="11" font-weight="600" letter-spacing="2.2" fill="${t.ink}" opacity="0.52">${caption}</text>
</svg>
`;
}

function main() {
  const raw = fs.readFileSync(WORKS_YAML, 'utf8');
  const data = yaml.load(raw);
  const works = Array.isArray(data?.works) ? data.works : [];

  fs.mkdirSync(OUT_DARK, { recursive: true });
  fs.mkdirSync(OUT_LIGHT, { recursive: true });

  for (let i = 0; i < works.length; i += 1) {
    const work = works[i];
    fs.writeFileSync(path.join(OUT_DARK, `${work.id}.svg`), renderSvg(work, i, 'dark'), 'utf8');
    fs.writeFileSync(path.join(OUT_LIGHT, `${work.id}.svg`), renderSvg(work, i, 'light'), 'utf8');
  }

  console.log(`Generated ${works.length} dark + ${works.length} light SVG covers (${works.length * 2} files).`);
}

main();

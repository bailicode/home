<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useTheme } from '@/composables/useTheme';

type Vec3 = [number, number, number];

interface TrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface PulseRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  tiltX: number;
  tiltY: number;
}

interface Palette {
  isDark: boolean;
  lineRgb: string;
  accentRgb: string;
  facetFillRgb: string;
  facetShadeRgb: string;
}

const GRID_STEP = 64;
const FIELD_RADIUS = 276;
const MAX_TRAIL = 18;
const FOV = 540;

const BLOCKED_SELECTOR = [
  'a',
  'button',
  'input',
  'textarea',
  'select',
  'label',
  '[role="button"]',
  '[role="dialog"]',
  '.site-header',
  '.site-footer',
  '.work-card',
  '.bento-card',
  '.spec-plate',
  '.cap-card',
  '.oss-plate',
  '.about-card',
  '.social-plate',
  '.spec-table-wrap',
  '.control-bar',
  '.drawer-backdrop',
  '.term-backdrop',
].join(',');

// Unit-radius normalized light vector from upper-left-front
const LIGHT: Vec3 = normalize([-0.45, -0.58, 0.68]);

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function computeNormal(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  const ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ac: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return normalize(cross(ab, ac));
}

function smoothStep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

const canvasRef = ref<HTMLCanvasElement | null>(null);
const { theme } = useTheme();

let ctx: CanvasRenderingContext2D | null = null;
let dpr = 1;
let vw = 0;
let vh = 0;
let rafId: number | null = null;
let lastTime = 0;
let disabled = false;

let pointerX = 0;
let pointerY = 0;
let targetEnergy = 0;
let energy = 0;
let insideBlank = false;
let lastMoveX = 0;
let lastMoveY = 0;
let lastMoveTime = 0;

const trails: TrailNode[] = [];
const rings: PulseRing[] = [];

function getPalette(): Palette {
  if (theme.value === 'light') {
    return {
      isDark: false,
      lineRgb: '24, 27, 33',
      accentRgb: '217, 65, 17',
      facetFillRgb: '250, 249, 245',
      facetShadeRgb: '205, 198, 184',
    };
  }
  return {
    isDark: true,
    lineRgb: '226, 229, 236',
    accentRgb: '255, 84, 31',
    facetFillRgb: '214, 220, 232',
    facetShadeRgb: '10, 12, 16',
  };
}

function isBlankArea(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return true;
  return !target.closest(BLOCKED_SELECTOR);
}

function resize() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  vw = window.innerWidth;
  vh = window.innerHeight;
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function ensureRunning() {
  if (disabled || rafId !== null || document.hidden) return;
  lastTime = performance.now();
  rafId = requestAnimationFrame(tick);
}

function onPointerMove(e: PointerEvent) {
  if (disabled || e.pointerType === 'touch') return;

  const now = performance.now();
  const blank = isBlankArea(e.target);
  pointerX = e.clientX;
  pointerY = e.clientY;
  insideBlank = blank;

  if (!blank) {
    targetEnergy = 0;
    lastMoveTime = now;
    return;
  }

  targetEnergy = 1;
  const dt = Math.max(8, now - (lastMoveTime || now));
  const rawVx = ((e.clientX - (lastMoveX || e.clientX)) / dt) * 1000;
  const rawVy = ((e.clientY - (lastMoveY || e.clientY)) / dt) * 1000;
  const vx = Math.max(-420, Math.min(420, rawVx));
  const vy = Math.max(-420, Math.min(420, rawVy));
  lastMoveX = e.clientX;
  lastMoveY = e.clientY;
  lastMoveTime = now;

  const lastTrail = trails[trails.length - 1];
  if (!lastTrail || Math.hypot(e.clientX - lastTrail.x, e.clientY - lastTrail.y) >= 18) {
    if (trails.length >= MAX_TRAIL) trails.shift();
    trails.push({ x: e.clientX, y: e.clientY, vx, vy, life: 0, maxLife: 0.75 });
  }

  ensureRunning();
}

function onPointerDown(e: PointerEvent) {
  if (disabled || e.pointerType === 'touch' || e.button !== 0) return;
  if (!isBlankArea(e.target)) return;

  pointerX = e.clientX;
  pointerY = e.clientY;
  insideBlank = true;
  targetEnergy = 1;
  lastMoveTime = performance.now();

  rings.push({
    x: e.clientX,
    y: e.clientY,
    life: 0,
    maxLife: 0.88,
    maxRadius: 112,
    tiltX: (e.clientY / Math.max(1, vh) - 0.5) * 0.25,
    tiltY: (e.clientX / Math.max(1, vw) - 0.5) * 0.25,
  });

  ensureRunning();
}

function onPointerLeave() {
  insideBlank = false;
  targetEnergy = 0;
}

function onVisibilityChange() {
  if (document.hidden && rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  } else if (!document.hidden && (trails.length || rings.length || energy > 0.004)) {
    ensureRunning();
  }
}

function projectPoint(wx: number, wy: number, wz: number, cx: number, cy: number): [number, number, number] {
  const scale = FOV / Math.max(120, FOV - wz);
  return [cx + (wx - cx) * scale, cy + (wy - cy) * scale, scale];
}

function sampleElevation(gx: number, gy: number): number {
  let z = 0;
  if (energy > 0.004) {
    const dx = gx - pointerX;
    const dy = gy - pointerY;
    const d2 = dx * dx + dy * dy;
    const sigma2 = 165 * 165;
    if (d2 < sigma2 * 3.8) {
      z += 42 * energy * Math.exp(-d2 / (2 * sigma2));
    }
  }
  for (let i = 0; i < trails.length; i += 1) {
    const tr = trails[i];
    const t = tr.life / tr.maxLife;
    const env = Math.sin(t * Math.PI) * (1 - t * 0.55);
    const dx = gx - tr.x;
    const dy = gy - tr.y;
    const d2 = dx * dx + dy * dy;
    const sigma2 = 110 * 110;
    if (d2 < sigma2 * 3.2) {
      const dist = Math.sqrt(d2);
      const wave = Math.cos(dist * 0.032 - t * 5.2);
      z += 16 * env * Math.exp(-d2 / (2 * sigma2)) * (0.55 + 0.45 * wave);
    }
  }
  return z;
}

function drawReliefMesh(c: CanvasRenderingContext2D, pal: Palette) {
  if (energy < 0.004 && trails.length === 0) return;

  // Determine bounding region of active nodes
  let minX = pointerX - FIELD_RADIUS;
  let maxX = pointerX + FIELD_RADIUS;
  let minY = pointerY - FIELD_RADIUS;
  let maxY = pointerY + FIELD_RADIUS;

  if (energy < 0.004 && trails.length > 0) {
    minX = Infinity;
    maxX = -Infinity;
    minY = Infinity;
    maxY = -Infinity;
  }
  for (let i = 0; i < trails.length; i += 1) {
    const tr = trails[i];
    if (tr.x - 190 < minX) minX = tr.x - 190;
    if (tr.x + 190 > maxX) maxX = tr.x + 190;
    if (tr.y - 190 < minY) minY = tr.y - 190;
    if (tr.y + 190 > maxY) maxY = tr.y + 190;
  }

  const c0 = Math.max(-1, Math.floor(minX / GRID_STEP));
  const c1 = Math.min(Math.ceil(vw / GRID_STEP) + 1, Math.ceil(maxX / GRID_STEP));
  const r0 = Math.max(-1, Math.floor(minY / GRID_STEP));
  const r1 = Math.min(Math.ceil(vh / GRID_STEP) + 1, Math.ceil(maxY / GRID_STEP));

  const cols = c1 - c0 + 1;
  const rows = r1 - r0 + 1;
  if (cols < 2 || rows < 2) return;

  const camX = pointerX || vw * 0.5;
  const camY = pointerY || vh * 0.5;

  const wxArr = new Float32Array(rows * cols);
  const wyArr = new Float32Array(rows * cols);
  const wzArr = new Float32Array(rows * cols);
  const pxArr = new Float32Array(rows * cols);
  const pyArr = new Float32Array(rows * cols);

  for (let r = 0; r < rows; r += 1) {
    const gy = (r0 + r) * GRID_STEP;
    for (let col = 0; col < cols; col += 1) {
      const gx = (c0 + col) * GRID_STEP;
      const idx = r * cols + col;
      const z = sampleElevation(gx, gy);
      const [px, py] = projectPoint(gx, gy, z, camX, camY);
      wxArr[idx] = gx;
      wyArr[idx] = gy;
      wzArr[idx] = z;
      pxArr[idx] = px;
      pyArr[idx] = py;
    }
  }

  // Draw lit architectural facets
  c.lineWidth = 1;
  for (let r = 0; r < rows - 1; r += 1) {
    for (let col = 0; col < cols - 1; col += 1) {
      const i00 = r * cols + col;
      const i10 = i00 + 1;
      const i01 = i00 + cols;
      const i11 = i01 + 1;

      const avgZ = (wzArr[i00] + wzArr[i10] + wzArr[i01] + wzArr[i11]) * 0.25;
      const maxZ = Math.max(wzArr[i00], wzArr[i10], wzArr[i01], wzArr[i11]);
      if (maxZ < 1.2) continue;

      const pA: Vec3 = [wxArr[i00], wyArr[i00], wzArr[i00]];
      const pB: Vec3 = [wxArr[i10], wyArr[i10], wzArr[i10]];
      const pC: Vec3 = [wxArr[i01], wyArr[i01], wzArr[i01]];
      const n = computeNormal(pA, pB, pC);
      const diff = Math.max(-1, Math.min(1, dot(n, LIGHT)));
      const strength = smoothStep((maxZ - 1.2) / 36);

      c.beginPath();
      c.moveTo(pxArr[i00], pyArr[i00]);
      c.lineTo(pxArr[i10], pyArr[i10]);
      c.lineTo(pxArr[i11], pyArr[i11]);
      c.lineTo(pxArr[i01], pyArr[i01]);
      c.closePath();

      // Lit vs shaded side
      if (diff >= 0.45) {
        const a = strength * (pal.isDark ? 0.085 : 0.34) * (diff - 0.2);
        c.fillStyle = `rgba(${pal.facetFillRgb}, ${a.toFixed(4)})`;
      } else {
        const a = strength * (pal.isDark ? 0.22 : 0.2) * (0.55 - diff);
        c.fillStyle = `rgba(${pal.facetShadeRgb}, ${a.toFixed(4)})`;
      }
      c.fill();

      // Crisp contour wireframe
      const edgeAlpha = strength * (pal.isDark ? 0.22 : 0.24);
      const isPeakFacet = avgZ > 20;
      c.strokeStyle = isPeakFacet
        ? `rgba(${pal.accentRgb}, ${(edgeAlpha * 0.85).toFixed(4)})`
        : `rgba(${pal.lineRgb}, ${edgeAlpha.toFixed(4)})`;
      c.stroke();
    }
  }

  // Subtle peak registration dots on elevated grid intersections
  for (let i = 0; i < rows * cols; i += 1) {
    const z = wzArr[i];
    if (z < 10) continue;
    const norm = smoothStep((z - 10) / 30);
    const radius = 1.2 + norm * 1.4;
    c.beginPath();
    c.arc(pxArr[i], pyArr[i], radius, 0, Math.PI * 2);
    if (z > 24) {
      c.fillStyle = `rgba(${pal.accentRgb}, ${(norm * (pal.isDark ? 0.72 : 0.65)).toFixed(4)})`;
    } else {
      c.fillStyle = `rgba(${pal.lineRgb}, ${(norm * (pal.isDark ? 0.35 : 0.32)).toFixed(4)})`;
    }
    c.fill();
  }
}

function drawPulseRings(c: CanvasRenderingContext2D, pal: Palette) {
  for (let i = 0; i < rings.length; i += 1) {
    const ring = rings[i];
    const t = ring.life / ring.maxLife;
    const eased = 1 - Math.pow(1 - t, 3);
    const radius = 14 + eased * ring.maxRadius;
    const alpha = (1 - t) * (pal.isDark ? 0.55 : 0.48);

    c.save();
    c.translate(ring.x, ring.y);
    c.rotate(ring.tiltY * 0.8);
    // Perspective tilted ellipse
    c.scale(1, 0.52 + Math.abs(ring.tiltX) * 0.45);
    c.beginPath();
    c.arc(0, 0, radius, 0, Math.PI * 2);
    c.strokeStyle = `rgba(${pal.accentRgb}, ${alpha.toFixed(4)})`;
    c.lineWidth = 1.6 * (1 - t * 0.45);
    c.stroke();

    if (t < 0.65) {
      c.beginPath();
      c.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
      c.strokeStyle = `rgba(${pal.lineRgb}, ${(alpha * 0.45).toFixed(4)})`;
      c.lineWidth = 1;
      c.setLineDash([4, 6]);
      c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  }
}

function tick(now: number) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  // Gently decay energy if pointer sits still inside blank space for > 1.8s
  const idleGoal = insideBlank && now - lastMoveTime < 1800 ? targetEnergy : 0;
  const lerpRate = idleGoal > energy ? 9 : 3.2;
  energy += (idleGoal - energy) * Math.min(1, dt * lerpRate);

  for (let i = trails.length - 1; i >= 0; i -= 1) {
    trails[i].life += dt;
    if (trails[i].life >= trails[i].maxLife) {
      trails.splice(i, 1);
    }
  }

  for (let i = rings.length - 1; i >= 0; i -= 1) {
    rings[i].life += dt;
    if (rings[i].life >= rings[i].maxLife) {
      rings.splice(i, 1);
    }
  }

  if (ctx) {
    ctx.clearRect(0, 0, vw, vh);
    const pal = getPalette();
    drawReliefMesh(ctx, pal);
    drawPulseRings(ctx, pal);
  }

  const stillActive = energy > 0.004 || trails.length > 0 || rings.length > 0;

  if (stillActive && !document.hidden) {
    rafId = requestAnimationFrame(tick);
  } else {
    if (ctx) ctx.clearRect(0, 0, vw, vh);
    energy = 0;
    rafId = null;
  }
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
  if (prefersReduced || coarsePointer) {
    disabled = true;
    return;
  }

  ctx = canvas.getContext('2d');
  if (!ctx) return;

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
});

onBeforeUnmount(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  window.removeEventListener('resize', resize);
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerdown', onPointerDown);
  document.removeEventListener('pointerleave', onPointerLeave);
  document.removeEventListener('visibilitychange', onVisibilityChange);
});
</script>

<template>
  <canvas ref="canvasRef" class="ambient-field-3d" aria-hidden="true" />
</template>

<style scoped>
.ambient-field-3d {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}
</style>

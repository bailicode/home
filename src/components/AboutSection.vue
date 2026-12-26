<script setup lang="ts">
import type { SiteConfig } from '@/types/portfolio';

defineProps<{
  site: SiteConfig;
}>();

const logoSrc = `${import.meta.env.BASE_URL}logo.svg`;
const FOCUS_COLORS = ['var(--accent)', 'var(--info)'];
</script>

<template>
  <section id="about" class="section-block about-section">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="section-kicker">{{ site.about.kicker }}</div>
          <h2 class="section-title">{{ site.about.title }}</h2>
        </div>
        <p class="section-desc">{{ site.about.lead }}</p>
      </div>

      <div class="about-grid">
        <!-- Left Identity & Bio Card -->
        <article class="about-card">
          <div class="about-identity">
            <div class="identity-left">
              <img :src="logoSrc" alt="" class="about-avatar" width="44" height="44" />
              <div class="identity-meta">
                <h3 class="identity-name">{{ site.name }}</h3>
                <p class="identity-role">{{ site.role }}</p>
              </div>
            </div>
            <span class="location-pill">
              <span class="status-led" aria-hidden="true" />
              <span>{{ site.location }}</span>
            </span>
          </div>

          <div class="about-bio">
            <p v-for="(paragraph, idx) in site.about.bio" :key="idx" class="bio-paragraph">
              {{ paragraph }}
            </p>
          </div>

          <div class="focus-block">
            <div class="block-label">ENERGY ALLOCATION // 70 / 30</div>
            <div class="focus-bar" aria-hidden="true">
              <span
                v-for="(item, idx) in site.about.focusSplit"
                :key="item.label"
                class="focus-seg"
                :style="{ width: `${item.pct}%`, background: FOCUS_COLORS[idx % FOCUS_COLORS.length] }"
              />
            </div>
            <div class="focus-grid">
              <div v-for="(item, idx) in site.about.focusSplit" :key="item.label" class="focus-cell">
                <div class="focus-head">
                  <span class="focus-dot" :style="{ background: FOCUS_COLORS[idx % FOCUS_COLORS.length] }" aria-hidden="true" />
                  <span class="focus-pct">{{ item.pct }}%</span>
                  <span class="focus-title">{{ item.label }}</span>
                </div>
                <p class="focus-note">{{ item.note }}</p>
              </div>
            </div>
          </div>

          <div class="principles-grid">
            <div v-for="item in site.about.principles" :key="item.code" class="principle-cell">
              <span class="principle-code">{{ item.code }}</span>
              <h4 class="principle-title">{{ item.title }}</h4>
              <p class="principle-desc">{{ item.desc }}</p>
            </div>
          </div>
        </article>

        <!-- Right Social Channels Plate -->
        <aside class="social-plate" aria-label="社交与联系入口">
          <div class="plate-head">
            <div class="plate-title">
              <span class="status-led" aria-hidden="true" />
              <span>CHANNELS // FIND ME ONLINE</span>
            </div>
            <span class="plate-tag">DIRECT</span>
          </div>

          <div class="social-cards">
            <a
              :href="site.github"
              target="_blank"
              rel="noopener noreferrer"
              class="social-card"
            >
              <span class="social-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
              </span>
              <span class="social-body">
                <span class="social-name">GitHub</span>
                <span class="social-handle">github.com/{{ site.handle }}</span>
                <span class="social-desc">开源主阵地 · 桌面工具、Agent Skills 与工程实践</span>
              </span>
              <span class="social-arrow" aria-hidden="true">↗</span>
            </a>

            <a
              :href="site.x"
              target="_blank"
              rel="noopener noreferrer"
              class="social-card"
            >
              <span class="social-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </span>
              <span class="social-body">
                <span class="social-name">X (Twitter)</span>
                <span class="social-handle">{{ site.xHandle }} · x.com/{{ site.handle }}</span>
                <span class="social-desc">AI 工程化造物日常、开源实测与产品更新动态</span>
              </span>
              <span class="social-arrow" aria-hidden="true">↗</span>
            </a>
          </div>

          <div class="sub-links">
            <a :href="site.blog" target="_blank" rel="noopener noreferrer" class="sub-link">
              <span class="sub-k">BLOG</span>
              <span class="sub-v">百里觅码 · blog.bailicode.com</span>
              <span class="sub-go" aria-hidden="true">↗</span>
            </a>
            <a :href="site.issues" target="_blank" rel="noopener noreferrer" class="sub-link">
              <span class="sub-k">ISSUES</span>
              <span class="sub-v">GitHub Issues 留言交流</span>
              <span class="sub-go" aria-hidden="true">↗</span>
            </a>
          </div>

          <blockquote class="about-motto">
            <p class="motto-line">“{{ site.motto }}”</p>
            <footer class="motto-cite">—— {{ site.mottoSource }}</footer>
          </blockquote>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-section {
  border-top: 1px solid var(--border);
}

.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.35rem;
}

@media (min-width: 980px) {
  .about-grid {
    grid-template-columns: minmax(0, 1.25fr) minmax(300px, 0.85fr);
    align-items: stretch;
  }
}

.about-card,
.social-plate {
  min-width: 0;
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 1.35rem;
  box-shadow: var(--specular), var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.about-card {
  border: 1px solid var(--border);
}

.social-plate {
  border: 1px solid var(--border-strong);
  justify-content: space-between;
}

@media (min-width: 640px) {
  .about-card,
  .social-plate {
    padding: 1.6rem;
  }
}

.about-identity {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.9rem;
  padding-bottom: 1.1rem;
  border-bottom: 1px solid var(--border);
}

.identity-left {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-width: 0;
}

.about-avatar {
  width: 44px;
  height: 44px;
  border-radius: 22.5%;
  flex-shrink: 0;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.24);
}

.identity-meta {
  min-width: 0;
}

.identity-name {
  font-size: 1.12rem;
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.25;
}

.identity-role {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
  margin-top: 0.15rem;
}

.location-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--text-secondary);
  padding: 0.28rem 0.6rem;
  border-radius: var(--radius-xs);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  white-space: nowrap;
}

.about-bio {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.bio-paragraph {
  font-size: 0.93rem;
  color: var(--text-secondary);
  line-height: 1.78;
}

.focus-block {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1rem 1.05rem;
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
}

.block-label {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--text-dim);
}

.focus-bar {
  display: flex;
  height: 8px;
  border-radius: 99px;
  overflow: hidden;
  gap: 3px;
  background: var(--surface-2);
}

.focus-seg {
  height: 100%;
  border-radius: 2px;
}

.focus-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.7rem;
}

@media (min-width: 560px) {
  .focus-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.focus-cell {
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.72rem 0.82rem;
}

.focus-head {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 0.25rem;
}

.focus-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.focus-pct {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}

.focus-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text);
}

.focus-note {
  font-size: 0.76rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.principles-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  margin-top: auto;
}

@media (min-width: 680px) {
  .principles-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.principle-cell {
  min-width: 0;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.85rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.principle-code {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: 0.1em;
}

.principle-title {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text);
}

.principle-desc {
  font-size: 0.76rem;
  color: var(--text-muted);
  line-height: 1.55;
}

.plate-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.68rem;
}

.plate-title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--text-secondary);
  font-weight: 700;
}

.plate-tag {
  color: var(--accent);
  background: var(--accent-soft);
  border: 1px solid var(--border-accent);
  padding: 0.14rem 0.44rem;
  border-radius: var(--radius-xs);
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.social-cards {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.social-card {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.85rem;
  padding: 0.95rem;
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  box-shadow: var(--specular);
  transition:
    border-color 0.2s ease,
    transform 0.2s var(--ease-out-expo),
    background-color 0.2s ease;
}

.social-card:hover {
  border-color: var(--accent);
  background: var(--surface-hover);
  transform: translateY(-2px);
}

.social-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}

.social-card:hover .social-icon {
  border-color: var(--accent);
  color: var(--accent);
}

.social-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.14rem;
}

.social-name {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text);
  line-height: 1.25;
}

.social-handle {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--accent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.social-desc {
  font-size: 0.76rem;
  color: var(--text-muted);
  line-height: 1.45;
}

.social-arrow {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--surface);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
  transition: all 0.2s var(--ease-out-expo);
}

.social-card:hover .social-arrow {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
  transform: translate(2px, -2px);
}

.sub-links {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.sub-link {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.6rem;
  padding: 0.62rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  font-size: 0.8rem;
  transition:
    border-color 0.18s ease,
    transform 0.16s ease;
}

.sub-link:hover {
  border-color: var(--accent);
  transform: translateX(2px);
}

.sub-k {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--accent);
}

.sub-v {
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub-go {
  font-family: var(--font-mono);
  color: var(--text-dim);
}

.about-motto {
  padding: 0.85rem 1rem;
  border-left: 2.5px solid var(--accent);
  background: linear-gradient(90deg, var(--accent-soft), transparent 88%);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}

.motto-line {
  font-family: var(--font-serif);
  font-size: 0.92rem;
  color: var(--text-secondary);
  letter-spacing: 0.03em;
  line-height: 1.65;
}

.motto-cite {
  margin-top: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
  letter-spacing: 0.06em;
}
</style>

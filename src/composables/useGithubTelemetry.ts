import { reactive } from 'vue';
import type { GithubRepoStats, GithubTelemetryState } from '@/types/portfolio';

const CACHE_KEY = 'baili-github-telemetry-v3';
const CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes

const FALLBACK_LANGUAGES = [
  { name: 'Go', pct: 46 },
  { name: 'TypeScript', pct: 26 },
  { name: 'Vue / CSS', pct: 18 },
  { name: 'Shell / K8s', pct: 10 },
];

const state = reactive<GithubTelemetryState>({
  status: 'idle',
  publicRepos: 36,
  totalStars: 180,
  followers: 60,
  languages: FALLBACK_LANGUAGES,
  repoMap: {},
  fetchedAt: null,
});

let hasTriggered = false;

interface GithubUserResponse {
  public_repos?: number;
  followers?: number;
}

interface GithubRepoResponse {
  full_name?: string;
  stargazers_count?: number;
  forks_count?: number;
  language?: string | null;
  pushed_at?: string;
  fork?: boolean;
}

function hydrateFromCache(): boolean {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<GithubTelemetryState>;
    if (!parsed.fetchedAt || Date.now() - parsed.fetchedAt > CACHE_TTL_MS) {
      return false;
    }
    state.status = 'live';
    state.publicRepos = parsed.publicRepos ?? state.publicRepos;
    state.totalStars = parsed.totalStars ?? state.totalStars;
    state.followers = parsed.followers ?? state.followers;
    state.languages = parsed.languages?.length ? parsed.languages : FALLBACK_LANGUAGES;
    state.repoMap = parsed.repoMap ?? {};
    state.fetchedAt = parsed.fetchedAt;
    return true;
  } catch {
    return false;
  }
}

function saveToCache() {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        publicRepos: state.publicRepos,
        totalStars: state.totalStars,
        followers: state.followers,
        languages: state.languages,
        repoMap: state.repoMap,
        fetchedAt: state.fetchedAt,
      }),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function useGithubTelemetry(handle: string, extraHandles: string[] = []) {
  async function load() {
    if (hasTriggered) return;
    hasTriggered = true;

    if (hydrateFromCache()) return;

    const handles = Array.from(
      new Set([handle, ...extraHandles].map((h) => h.trim()).filter(Boolean)),
    );

    state.status = 'loading';
    try {
      const results = await Promise.allSettled(
        handles.map(async (h) => {
          const [userRes, reposRes] = await Promise.all([
            fetch(`https://api.github.com/users/${encodeURIComponent(h)}`, {
              headers: { Accept: 'application/vnd.github+json' },
            }),
            fetch(`https://api.github.com/users/${encodeURIComponent(h)}/repos?per_page=100&sort=updated`, {
              headers: { Accept: 'application/vnd.github+json' },
            }),
          ]);
          if (!userRes.ok || !reposRes.ok) {
            throw new Error(`GitHub API HTTP ${userRes.status}/${reposRes.status} for ${h}`);
          }
          const userData = (await userRes.json()) as GithubUserResponse;
          const reposData = (await reposRes.json()) as GithubRepoResponse[];
          return { userData, reposData };
        }),
      );

      const fulfilled = results.filter(
        (r): r is PromiseFulfilledResult<{ userData: GithubUserResponse; reposData: GithubRepoResponse[] }> =>
          r.status === 'fulfilled',
      );
      if (fulfilled.length === 0) {
        throw new Error('All GitHub telemetry fetches failed');
      }

      const repoMap: Record<string, GithubRepoStats> = {};
      const langCount: Record<string, number> = {};
      let publicReposSum = 0;
      let followersSum = 0;
      let starSum = 0;

      for (const { value } of fulfilled) {
        publicReposSum += value.userData.public_repos ?? 0;
        followersSum += value.userData.followers ?? 0;
        for (const repo of value.reposData) {
          const stars = repo.stargazers_count ?? 0;
          starSum += stars;
          if (repo.full_name) {
            repoMap[repo.full_name.toLowerCase()] = {
              stars,
              forks: repo.forks_count ?? 0,
              language: repo.language ?? null,
              pushedAt: repo.pushed_at ?? '',
            };
          }
          if (repo.language && !repo.fork) {
            langCount[repo.language] = (langCount[repo.language] ?? 0) + 1;
          }
        }
      }

      const sortedLangs = Object.entries(langCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);
      const totalLangRepos = sortedLangs.reduce((acc, [, count]) => acc + count, 0);

      state.publicRepos = publicReposSum || state.publicRepos;
      state.followers = followersSum || state.followers;
      state.totalStars = starSum;
      state.repoMap = repoMap;
      state.languages =
        totalLangRepos > 0
          ? sortedLangs.map(([name, count]) => ({
              name,
              pct: Math.max(6, Math.round((count / totalLangRepos) * 100)),
            }))
          : FALLBACK_LANGUAGES;
      state.fetchedAt = Date.now();
      state.status = 'live';
      saveToCache();
    } catch {
      state.status = 'fallback';
    }
  }

  function getRepoStats(repoSlug?: string): GithubRepoStats | null {
    if (!repoSlug) return null;
    const normalized = repoSlug.toLowerCase();
    const direct = state.repoMap[normalized];
    if (direct) return direct;
    if (normalized.startsWith('bailicode/')) {
      return state.repoMap[`yezihack/${normalized.slice('bailicode/'.length)}`] ?? null;
    }
    return null;
  }

  return {
    telemetry: state,
    load,
    getRepoStats,
  };
}

import { marked } from 'marked';
import snapshot from '../data/github-snapshot.json';

/**
 * Everything the site shows from GitHub is read at build time:
 * the profile README (shown as readme.txt) and every public repo with its README.
 * If the GitHub API can't be reached (offline, rate limit), the build falls back
 * to src/data/github-snapshot.json so it never ships an empty page.
 */
export const OWNER = 'stamatissdr';

/** Shown first on the projects page, in this order. Everything else follows by last push. */
const FEATURED = [
  'edge-ai-smart-factory',
  'field-sentinel-showcase',
  'Optimal-Truck-Route-Finder-Using-Ant-Colony-Optimization-ACO-',
];
/** Public repos that should not appear as projects. */
const HIDDEN = [OWNER];

export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  url: string;
  pushedAt: string;
  html: string;
}

interface RawRepo {
  name: string;
  description: string | null;
  language: string | null;
  branch: string;
  pushedAt: string;
  readmePath: string;
  readme: string;
}

const API = 'https://api.github.com';
const headers: Record<string, string> = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'personalportf-build',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function api<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`);
  return res.json() as Promise<T>;
}

async function readmeOf(repo: string): Promise<{ text: string; path: string } | null> {
  const res = await fetch(`${API}/repos/${OWNER}/${repo}/readme`, { headers });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub ${res.status} for README of ${repo}`);
  const data = (await res.json()) as { content: string; path: string };
  return { text: Buffer.from(data.content, 'base64').toString('utf8'), path: data.path };
}

async function fetchLive(): Promise<{ profile: string; repos: RawRepo[] }> {
  type ApiRepo = {
    name: string; description: string | null; language: string | null; fork: boolean;
    archived: boolean; private: boolean; default_branch: string; pushed_at: string;
  };
  const list = await api<ApiRepo[]>(`/users/${OWNER}/repos?type=owner&per_page=100`);
  const profile = await readmeOf(OWNER);
  const repos: RawRepo[] = [];
  for (const r of list) {
    if (r.private || r.fork || HIDDEN.includes(r.name)) continue;
    const readme = await readmeOf(r.name);
    repos.push({
      name: r.name, description: r.description, language: r.language, branch: r.default_branch,
      pushedAt: r.pushed_at, readmePath: readme?.path ?? 'README.md',
      readme: readme?.text ?? `# ${r.name}\n\n${r.description ?? 'No README yet.'}`,
    });
  }
  return { profile: profile?.text ?? snapshot.profile, repos };
}

/** Render GitHub-flavoured Markdown, pointing relative links and images back at the repo. */
function render(md: string, repo: string, branch: string, readmePath = 'README.md'): string {
  const dir = readmePath.includes('/') ? readmePath.slice(0, readmePath.lastIndexOf('/') + 1) : '';
  const abs = (p: string, kind: 'blob' | 'raw') =>
    /^(https?:|mailto:|#|\/\/)/.test(p)
      ? p
      : kind === 'raw'
        ? `https://raw.githubusercontent.com/${OWNER}/${repo}/${branch}/${dir}${p.replace(/^\.?\//, '')}`
        : `https://github.com/${OWNER}/${repo}/blob/${branch}/${dir}${p.replace(/^\.?\//, '')}`;
  return (marked.parse(md, { gfm: true, async: false }) as string)
    .replace(/<img([^>]*?)src="([^"]+)"/g, (_m, a, p) => `<img${a}src="${abs(p, 'raw')}"`)
    .replace(/<a href="([^"]+)"/g, (_m, p) => `<a target="_blank" rel="noopener" href="${abs(p, 'blob')}"`);
}

let cache: Promise<{ profileHtml: string; repos: Repo[] }> | undefined;

export function getGitHub() {
  cache ??= (async () => {
    let data: { profile: string; repos: RawRepo[] };
    try {
      data = await fetchLive();
      console.log(`[github] fetched ${data.repos.length} public repos live`);
    } catch (e) {
      console.warn(`[github] live fetch failed (${(e as Error).message}); using snapshot`);
      data = snapshot as { profile: string; repos: RawRepo[] };
    }
    const rank = (n: string) => (FEATURED.includes(n) ? FEATURED.indexOf(n) : FEATURED.length);
    const repos = data.repos
      .sort((a, b) => rank(a.name) - rank(b.name) || b.pushedAt.localeCompare(a.pushedAt))
      .map((r) => ({
        name: r.name, description: r.description, language: r.language, pushedAt: r.pushedAt,
        url: `https://github.com/${OWNER}/${r.name}`,
        html: render(r.readme, r.name, r.branch, r.readmePath),
      }));
    return { profileHtml: render(data.profile, OWNER, 'main'), repos };
  })();
  return cache;
}

import type { Profile, Repo, Developer } from '../types';
const BASE = 'https://api.github.com';
const TTL = 5 * 60 * 1000;
const MAX_PAGES = 5;
const cache = new Map<string, Developer>();

export class ApiError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = 'ApiError'; }
}
export function normalizeUsername(value: string) {
  const username = value.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/.test(username) || username.includes('--')) {
    throw new ApiError('Enter a valid GitHub username (letters, numbers and single hyphens).');
  }
  return username;
}
async function request<T>(path: string, signal?: AbortSignal): Promise<{ data: T; next: boolean }> {
  let response: Response;
  try {
    response = await fetch(BASE + path, { signal, headers: { Accept: 'application/vnd.github+json' } });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Could not connect to GitHub. Check your internet connection and try again.');
  }
  if (response.status === 404) throw new ApiError('GitHub user not found. Check the username and try again.', 404);
  if ((response.status === 403 && (response.headers.get('x-ratelimit-remaining') === '0' || response.headers.has('retry-after'))) || response.status === 429) {
    const reset = Number(response.headers.get('x-ratelimit-reset'));
    const time = reset > 0 ? ' Try again after ' + new Date(reset * 1000).toLocaleTimeString() + '.' : ' Try again later.';
    throw new ApiError('GitHub API rate limit reached.' + time, response.status);
  }
  if (!response.ok) throw new ApiError('GitHub returned an error (' + response.status + '). Please retry.', response.status);
  try {
    return { data: await response.json() as T, next: /rel="next"/.test(response.headers.get('link') || '') };
  } catch { throw new ApiError('GitHub returned an unreadable response. Please retry.'); }
}
export function clearCache() { cache.clear(); }
export async function getDeveloper(raw: string, signal?: AbortSignal, force = false): Promise<Developer> {
  const username = normalizeUsername(raw);
  const cached = cache.get(username);
  if (!force && cached && Date.now() - cached.fetchedAt < TTL) return cached;
  const path = '/users/' + encodeURIComponent(username);
  const repoPath = (page: number) => path + '/repos?type=owner&sort=updated&direction=desc&per_page=100&page=' + page;
  const { data: profile } = await request<Profile>(path, signal);
  let { data: repos, next } = await request<Repo[]>(repoPath(1), signal);
  for (let page = 2; next && page <= MAX_PAGES; page++) {
    const result = await request<Repo[]>(repoPath(page), signal);
    repos = repos.concat(result.data); next = result.next;
  }
  const unique = [...new Map(repos.map(repo => [repo.id, repo])).values()];
  const developer = { profile, repos: unique, fetchedAt: Date.now(), truncated: next || profile.public_repos > unique.length };
  // Limit memory growth for long sessions.
  if (cache.size >= 20) cache.delete(cache.keys().next().value!);
  cache.set(username, developer);
  return developer;
}

import type { Repo, Sort } from '../types';

export function summarize(repos: Repo[]) {
  const stars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const forks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const languages = new Map<string, number>();
  for (const repo of repos) {
    const lang = repo.language || 'Unspecified';
    languages.set(lang, (languages.get(lang) || 0) + 1);
  }
  const languageData = [...languages].map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value || a.name.localeCompare(b.name));
  const top = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 5);
  const years = new Map<string, number>();
  for (const repo of repos) {
    const year = repo.created_at.slice(0, 4);
    years.set(year, (years.get(year) || 0) + 1);
  }
  return { stars, forks, averageStars: repos.length ? stars / repos.length : 0, languages: languageData, top,
    years: [...years].sort(([a], [b]) => a.localeCompare(b)).map(([year, count]) => ({ year, count })) };
}
export function filterRepos(repos: Repo[], query: string, language: string, sort: Sort, includeForks: boolean) {
  const term = query.trim().toLowerCase();
  return repos.filter(r => (includeForks || !r.fork) && (language === 'all' || (r.language || 'Unspecified') === language) &&
    (r.name.toLowerCase().includes(term) || (r.description || '').toLowerCase().includes(term)))
    .sort((a,b) => sort === 'stars' ? b.stargazers_count - a.stargazers_count : sort === 'forks' ? b.forks_count - a.forks_count : sort === 'updated' ? b.updated_at.localeCompare(a.updated_at) : a.name.localeCompare(b.name));
}
export const formatNumber = (n: number) => new Intl.NumberFormat('en', { notation: n >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n);

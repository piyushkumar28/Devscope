export interface Profile {
  login: string; name: string | null; avatar_url: string; bio: string | null;
  html_url: string; location: string | null; company: string | null;
  public_repos: number; followers: number; following: number; created_at: string;
}
export interface Repo {
  id: number; name: string; description: string | null; html_url: string;
  language: string | null; stargazers_count: number; forks_count: number;
  open_issues_count: number; fork: boolean; archived: boolean;
  created_at: string; updated_at: string;
}
export interface Developer {
  profile: Profile; repos: Repo[]; fetchedAt: number; truncated: boolean;
}
export type Sort = 'stars' | 'updated' | 'forks' | 'name';

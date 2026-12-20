import { describe, expect, it } from 'vitest';
import { filterRepos, summarize } from './analytics';
import type { Repo } from '../types';
function repo(id:number, name:string, stars:number, language:string|null, overrides:Partial<Repo>={}):Repo {
  return {id,name,stargazers_count:stars,language,description:null,html_url:'https://github.com/example/'+name,forks_count:id,open_issues_count:0,fork:false,archived:false,created_at:'2024-01-01',updated_at:'2025-01-01',...overrides};
}
const repos=[repo(1,'api',10,'Python'),repo(2,'web',20,'TypeScript',{fork:true,description:'Dashboard',created_at:'2025-01-01'}),repo(3,'notes',0,null)];
describe('analytics',()=>{
  it('aggregates stars, forks and averages',()=>{expect(summarize(repos)).toMatchObject({stars:30,forks:6,averageStars:10});});
  it('counts primary languages and unspecified',()=>{expect(summarize(repos).languages).toEqual([{name:'Python',value:1},{name:'TypeScript',value:1},{name:'Unspecified',value:1}]);});
  it('groups repository creation years',()=>{expect(summarize(repos).years).toEqual([{year:'2024',count:2},{year:'2025',count:1}]);});
  it('handles empty data without NaN',()=>{expect(summarize([])).toMatchObject({stars:0,forks:0,averageStars:0,languages:[],top:[],years:[]});});
  it('sorts without mutating original data',()=>{expect(filterRepos(repos,'','all','stars',true).map(r=>r.name)).toEqual(['web','api','notes']);expect(repos[0].name).toBe('api');});
  it('searches descriptions case-insensitively',()=>{expect(filterRepos(repos,'DASHBOARD','all','name',true).map(r=>r.name)).toEqual(['web']);});
  it('filters by language and fork status',()=>{expect(filterRepos(repos,'','Python','stars',false)).toHaveLength(1);expect(filterRepos(repos,'','TypeScript','stars',false)).toHaveLength(0);});
});

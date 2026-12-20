import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearCache, getDeveloper, normalizeUsername } from './github';
const profile={login:'octocat',public_repos:2};
const firstRepo={id:1},secondRepo={id:2};
const json=(data:unknown,headers:Record<string,string>={})=>new Response(JSON.stringify(data),{headers});
let mock:ReturnType<typeof vi.fn>;
beforeEach(()=>{clearCache();mock=vi.fn();vi.stubGlobal('fetch',mock);});
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
describe('GitHub service',()=>{
  it('normalizes valid names and rejects invalid names',()=>{expect(normalizeUsername(' OctoCat ')).toBe('octocat');expect(()=>normalizeUsername('a/b')).toThrow();expect(()=>normalizeUsername('-bad')).toThrow();expect(()=>normalizeUsername('a--b')).toThrow();});
  it('loads paginated repositories and reuses cache',async()=>{mock.mockResolvedValueOnce(json(profile)).mockResolvedValueOnce(json([firstRepo],{link:'<https://api.github.com/users/octocat/repos?page=2>; rel="next"'})).mockResolvedValueOnce(json([secondRepo]));const result=await getDeveloper('octocat');expect(result.repos).toEqual([firstRepo,secondRepo]);expect(result.truncated).toBe(false);expect(await getDeveloper('OCTOCAT')).toBe(result);expect(mock).toHaveBeenCalledTimes(3);});
  it('bypasses cache on explicit refresh',async()=>{mock.mockResolvedValueOnce(json(profile)).mockResolvedValueOnce(json([firstRepo])).mockResolvedValueOnce(json(profile)).mockResolvedValueOnce(json([secondRepo]));await getDeveloper('octocat');expect((await getDeveloper('octocat',undefined,true)).repos).toEqual([secondRepo]);expect(mock).toHaveBeenCalledTimes(4);});
  it('expires cached data after five minutes',async()=>{vi.useFakeTimers();mock.mockResolvedValueOnce(json(profile)).mockResolvedValueOnce(json([])).mockResolvedValueOnce(json(profile)).mockResolvedValueOnce(json([firstRepo]));await getDeveloper('octocat');vi.advanceTimersByTime(300001);expect((await getDeveloper('octocat')).repos).toEqual([firstRepo]);});
  it('reports not found',async()=>{mock.mockResolvedValue(new Response('',{status:404}));await expect(getDeveloper('octocat')).rejects.toThrow('not found');});
  it('reports rate limit',async()=>{mock.mockResolvedValue(new Response('',{status:403,headers:{'x-ratelimit-remaining':'0'}}));await expect(getDeveloper('octocat')).rejects.toThrow('rate limit');});
  it('reports network failure',async()=>{mock.mockRejectedValue(new TypeError('offline'));await expect(getDeveloper('octocat')).rejects.toThrow('internet connection');});
  it('caps pagination and indicates partial coverage',async()=>{mock.mockResolvedValueOnce(json({...profile,public_repos:600}));for(let i=1;i<=5;i++)mock.mockResolvedValueOnce(json([{id:i}],{link:'<https://api.github.com/users/octocat/repos?page=2>; rel="next"'}));expect((await getDeveloper('octocat')).truncated).toBe(true);expect(mock).toHaveBeenCalledTimes(6);});
  it('handles an empty profile',async()=>{mock.mockResolvedValueOnce(json({...profile,public_repos:0})).mockResolvedValueOnce(json([]));expect((await getDeveloper('octocat')).repos).toEqual([]);});
});

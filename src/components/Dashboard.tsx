import Avatar from './Avatar';
import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, GitFork, Star, Users, MapPin, Building2, Search, ChevronLeft, ChevronRight, Calendar, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { filterRepos, formatNumber as fmt, summarize } from '../lib/analytics';
import type { Developer, Sort } from '../types';

const COLORS = ['#6366f1','#14b8a6','#f59e0b','#38bdf8','#f472b6','#a78bfa','#94a3b8'];
export function ProfileCard({ developer }: { developer: Developer }) {
  const p = developer.profile;
  return <section className="panel profile">
    <Avatar key={p.login} profile={p} className="avatar"/>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2>{p.name || p.login}</h2><span className="tag">GitHub profile</span></div>
      <p className="muted">@{p.login}</p><p className="bio">{p.bio || 'No public bio provided.'}</p>
      <div className="flex flex-wrap gap-x-5 gap-y-2 muted text-sm">
        {p.location && <span className="inline-flex items-center gap-1"><MapPin size={15}/>{p.location}</span>}
        {p.company && <span className="inline-flex items-center gap-1"><Building2 size={15}/>{p.company}</span>}
        <span className="inline-flex items-center gap-1"><Calendar size={15}/>Joined {new Date(p.created_at).getUTCFullYear()}</span>
        <span>{fmt(p.following)} following</span>
      </div>
    </div>
    <a className="secondary shrink-0" href={p.html_url} target="_blank" rel="noreferrer">View profile <ArrowUpRight size={15}/></a>
  </section>;
}
function Stat({ title, value, icon, detail }: { title: string; value: number; icon: React.ReactNode; detail: string }) {
  return <div className="panel stat"><div className="flex justify-between items-center"><span className="muted text-sm">{title}</span><span className="stat-icon">{icon}</span></div><strong className="number" title={String(value)}>{fmt(value)}</strong><span className="muted text-xs">{detail}</span></div>;
}
export default function Dashboard({ developer, onRefresh }: { developer: Developer; onRefresh: () => void }) {
  const [query,setQuery] = useState('');
  const [language,setLanguage] = useState('all');
  const [sort,setSort] = useState<Sort>('stars');
  const [includeForks,setIncludeForks] = useState(true);
  const [page,setPage] = useState(1);
  const stats = useMemo(() => summarize(developer.repos), [developer.repos]);
  const visible = useMemo(() => filterRepos(developer.repos,query,language,sort,includeForks),[developer.repos,query,language,sort,includeForks]);
  const pageCount = Math.max(1,Math.ceil(visible.length / 9));
  const current = Math.min(page,pageCount);
  const languageChart = stats.languages.length <= 6 ? stats.languages : [...stats.languages.slice(0,6),{ name:'Other languages',value:stats.languages.slice(6).reduce((a,b)=>a+b.value,0) }];
  return <div className="space-y-5">
    <ProfileCard developer={developer}/>
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs muted">
      <span>Analyzing {developer.repos.length} of {developer.profile.public_repos} public repositories · Updated {new Date(developer.fetchedAt).toLocaleString()}</span>
      <button className="text-link" onClick={onRefresh}><RefreshCw size={13}/>Refresh data</button>
    </div>
    {developer.truncated && <p className="notice">Analytics are based on the repositories retrieved (up to 500, most recently updated first). Totals may be incomplete.</p>}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <Stat title="Public repositories" value={developer.profile.public_repos} icon={<BookOpen size={17}/>} detail="Profile total"/>
      <Stat title="Repository stars" value={stats.stars} icon={<Star size={17}/>} detail="Across analyzed repos"/>
      <Stat title="Total forks" value={stats.forks} icon={<GitFork size={17}/>} detail="Across analyzed repos"/>
      <Stat title="Followers" value={developer.profile.followers} icon={<Users size={17}/>} detail="Public profile"/>
    </div>
    <div className="grid lg:grid-cols-2 gap-4">
      <section className="panel chart"><h3>Language distribution</h3><p className="muted text-sm">Primary language by repository count</p>
        {languageChart.length ? <><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={languageChart} nameKey="name" dataKey="value" innerRadius="57%" outerRadius="90%" paddingAngle={2} stroke="none" isAnimationActive={false}>{languageChart.map((entry,i)=><Cell key={entry.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip contentStyle={{background:'#172033',border:'1px solid #475569',borderRadius:8}} itemStyle={{color:'#f8fafc'}}/></PieChart></ResponsiveContainer><div className="chart-center"><strong>{developer.repos.length}</strong><span>repositories</span></div></div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">{languageChart.map((item,i)=><span key={item.name} className="flex items-center gap-1.5"><i style={{background:COLORS[i%COLORS.length]}} className="legend-dot"/>{item.name} · {item.value}</span>)}</div></> : <div className="chart-empty">No public repositories to analyze.</div>}
      </section>
      <section className="panel chart"><h3>Repositories created</h3><p className="muted text-sm">Creation year of analyzed repositories — not commit activity</p>
        {stats.years.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.years} margin={{top:16,right:8,left:-20,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)"/><XAxis dataKey="year" tick={{fill:'var(--muted)',fontSize:11}} tickLine={false} axisLine={false}/><YAxis allowDecimals={false} tick={{fill:'var(--muted)',fontSize:11}} tickLine={false} axisLine={false}/><Tooltip contentStyle={{background:'#172033',border:'1px solid #475569',borderRadius:8}} itemStyle={{color:'#f8fafc'}} labelStyle={{color:'#fff'}}/><Bar dataKey="count" name="Repositories" isAnimationActive={false} fill="#818cf8" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div> : <div className="chart-empty">No repository creation dates.</div>}
        <p className="muted text-xs">Average stars per analyzed repository: {stats.averageStars.toFixed(1)}</p>
      </section>
    </div>
    <section className="panel">
      <div className="flex flex-wrap justify-between items-start gap-3"><div><h3>Popular repositories</h3><p className="muted text-sm">Top 5 by stars</p></div><Star size={20} className="muted"/></div>
      <div className="mt-4 space-y-3">{stats.top.length ? stats.top.map(repo=><div key={repo.id} className="top-repo"><a href={repo.html_url} target="_blank" rel="noreferrer" className="truncate text-link">{repo.name}<ArrowUpRight size={12}/></a><div className="bar-track"><div style={{width:stats.top[0].stargazers_count ? (repo.stargazers_count/stats.top[0].stargazers_count*100)+'%' : '0%'}}/></div><span className="text-right tabular-nums muted">{fmt(repo.stargazers_count)}</span></div>) : <p className="muted text-sm">No repositories found.</p>}</div>
    </section>
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h3>Repository explorer</h3><p className="muted text-sm">{visible.length} matching repositories</p></div></div>
      <div className="filters mt-4">
        <label className="search-field"><Search size={16}/><input aria-label="Search repositories" placeholder="Search repositories..." value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label>
        <select aria-label="Filter language" value={language} onChange={e=>{setLanguage(e.target.value);setPage(1);}}><option value="all">All languages</option>{stats.languages.map(l=><option key={l.name}>{l.name}</option>)}</select>
        <select aria-label="Sort repositories" value={sort} onChange={e=>{setSort(e.target.value as Sort);setPage(1);}}><option value="stars">Most stars</option><option value="updated">Recently updated</option><option value="forks">Most forks</option><option value="name">Name A–Z</option></select>
        <label className="flex items-center gap-2 text-sm muted"><input type="checkbox" checked={includeForks} onChange={e=>{setIncludeForks(e.target.checked);setPage(1);}}/>Include forks</label>
      </div>
      {!visible.length ? <p className="chart-empty">No matching repositories. Try changing your filters.</p> : <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">{visible.slice((current-1)*9,current*9).map(repo=><article className="repo-card" key={repo.id}><div className="flex justify-between items-start gap-2"><a className="repo-name" href={repo.html_url} target="_blank" rel="noreferrer">{repo.name}</a><ArrowUpRight size={15} className="muted shrink-0"/></div><p className="repo-description">{repo.description || 'No description provided.'}</p><div className="flex flex-wrap gap-2 text-xs">{repo.language && <span className="tag">{repo.language}</span>}{repo.fork && <span className="tag">Fork</span>}{repo.archived && <span className="tag">Archived</span>}</div><div className="flex flex-wrap gap-4 text-xs muted mt-auto pt-3"><span className="inline-flex gap-1 items-center"><Star size={13}/>{fmt(repo.stargazers_count)}</span><span className="inline-flex gap-1 items-center"><GitFork size={13}/>{fmt(repo.forks_count)}</span><span>Updated {repo.updated_at.slice(0,10)}</span></div></article>)}</div>}
      {pageCount>1 && <div className="flex items-center justify-center gap-4 mt-5"><button aria-label="Previous page" className="secondary" disabled={current===1} onClick={()=>setPage(current-1)}><ChevronLeft size={16}/></button><span className="muted text-sm">Page {current} of {pageCount}</span><button aria-label="Next page" className="secondary" disabled={current===pageCount} onClick={()=>setPage(current+1)}><ChevronRight size={16}/></button></div>}
    </section>
  </div>;
}

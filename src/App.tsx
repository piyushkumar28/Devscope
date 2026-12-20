import { lazy, Suspense, useEffect, useState } from 'react';
import { Activity, ChartNoAxesCombined, Github, GitCompareArrows, Search, Moon, Sun, ArrowRight, AlertCircle, LoaderCircle, Database, Code2 } from 'lucide-react';
const Dashboard = lazy(() => import('./components/Dashboard'));
import Comparison from './components/Comparison';
import { useDeveloper } from './lib/useDeveloper';

function Status({loading,error,retry}: {loading:boolean;error:string;retry:()=>void}) {
  if (loading) return <div className="panel status" role="status"><LoaderCircle className="animate-spin accent" size={28}/><h3>Fetching GitHub data</h3><p className="muted text-sm">Loading profile and public repositories…</p><div className="skeleton"/><div className="skeleton short"/></div>;
  if (error) return <div className="panel status" role="alert"><AlertCircle size={28} className="text-rose-400"/><h3>Unable to load profile</h3><p className="muted text-sm">{error}</p><button className="secondary" onClick={retry}>Try again</button></div>;
  return null;
}
export default function App() {
  const [tab,setTab]=useState<'explore'|'compare'>('explore');
  const [username,setUsername]=useState('');
  const [other,setOther]=useState('');
  const [attempt,setAttempt]=useState('');
  const [pair,setPair]=useState<[string,string]>(['','']);
  const [theme,setTheme]=useState<'dark'|'light'>(()=>{try{return localStorage.getItem('devscope-theme')==='light'?'light':'dark';}catch{return 'dark';}});
  const explorer=useDeveloper(), left=useDeveloper(), right=useDeveloper();
  useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('devscope-theme',theme);}catch{/* storage disabled */}},[theme]);
  function search(value:string,force=false){setUsername(value);setAttempt(value);void explorer.search(value,force);}
  function compare(a:string,b:string){setPair([a,b]);void left.search(a);void right.search(b);}
  return <div className="app-shell">
    <header className="header"><div className="shell header-inner">
      <a className="brand" href="#" onClick={e=>{e.preventDefault();setTab('explore');}}><span className="brand-mark"><Activity size={24}/></span><span>DevScope<span className="brand-dot">.</span><small>Developer analytics</small></span></a>
      <nav aria-label="Main navigation"><button className={tab==='explore'?'nav active':'nav'} onClick={()=>setTab('explore')}><ChartNoAxesCombined size={17}/>Explore</button><button className={tab==='compare'?'nav active':'nav'} onClick={()=>setTab('compare')}><GitCompareArrows size={17}/>Compare</button></nav>
      <div className="flex gap-2 items-center"><a href="https://docs.github.com/en/rest" target="_blank" rel="noreferrer" className="icon-button" aria-label="GitHub API documentation"><Github size={20}/></a><button className="icon-button" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button></div>
    </div></header>
    <main className="shell main">
      <div className="intro"><h1>{tab==='explore'?'Developer intelligence':'Compare developers'}<span className="brand-dot">.</span></h1><p>{tab==='explore'?'Explore public GitHub profiles, discover repository trends and understand open-source portfolios.':'Put two public GitHub profiles side by side and explore their repository metrics.'}</p></div>
      {tab==='explore'?<>
        <form className="panel search-panel" onSubmit={e=>{e.preventDefault();search(username);}}><label htmlFor="username" className="font-semibold text-sm">GitHub username</label><div className="search-row"><div className="search-field"><Github size={20}/><input id="username" autoComplete="off" required value={username} placeholder="e.g. torvalds" onChange={e=>setUsername(e.target.value)}/></div><button className="primary" type="submit"><Search size={17}/>Explore profile<ArrowRight size={16}/></button></div><div className="flex flex-wrap items-center gap-2 text-xs muted">Try a profile: {['octocat','torvalds','gaearon'].map(name=><button type="button" className="suggestion" key={name} onClick={()=>search(name)}>{name}</button>)}</div></form>
        <div className="mt-5"><Status loading={explorer.loading} error={explorer.error} retry={()=>search(attempt,true)}/>
        {explorer.data && <Suspense fallback={<div className="panel status" role="status">Loading analytics…</div>}><Dashboard key={explorer.data.profile.login} developer={explorer.data} onRefresh={()=>search(explorer.data!.profile.login,true)}/></Suspense>}
        {!explorer.data&&!explorer.loading&&!explorer.error&&<section className="panel welcome"><div className="welcome-icon"><ChartNoAxesCombined size={42}/></div><h2>Discover the story behind the code</h2><p className="muted">Enter a username above to analyze a developer's public GitHub profile.</p><div className="grid sm:grid-cols-3 gap-3 mt-6 w-full"><div className="feature"><Code2 size={21}/><strong>Repository insights</strong><span>Search, filter and sort</span></div><div className="feature"><ChartNoAxesCombined size={21}/><strong>Visual analytics</strong><span>Languages, stars and trends</span></div><div className="feature"><Database size={21}/><strong>Efficient requests</strong><span>Five-minute session cache</span></div></div></section>}</div>
      </>:<>
        <form className="panel space-y-3" onSubmit={e=>{e.preventDefault();compare(username,other);}}><div className="grid sm:grid-cols-2 gap-3"><label className="block text-sm font-semibold">First username<div className="search-field mt-2"><Github size={18}/><input required value={username} placeholder="e.g. torvalds" onChange={e=>setUsername(e.target.value)}/></div></label><label className="block text-sm font-semibold">Second username<div className="search-field mt-2"><Github size={18}/><input required value={other} placeholder="e.g. gaearon" onChange={e=>setOther(e.target.value)}/></div></label></div><button type="submit" className="primary"><GitCompareArrows size={17}/>Compare profiles</button></form>
        <div className="mt-5 space-y-4">
          {(left.loading||right.loading)&&<Status loading={true} error="" retry={()=>compare(...pair)}/>}
          {!left.loading&&!right.loading&&(left.error||right.error)&&<Status loading={false} error={[left.error?'First profile: '+left.error:'',right.error?'Second profile: '+right.error:''].filter(Boolean).join(' ')} retry={()=>compare(...pair)}/>}
          {left.data&&right.data&&!left.loading&&!right.loading&&<Comparison first={left.data} second={right.data}/>}
          {!left.data&&!right.data&&!left.loading&&!right.loading&&!left.error&&!right.error&&<section className="panel status"><GitCompareArrows size={36} className="accent"/><h3>Compare two GitHub profiles</h3><p className="muted text-sm">Enter both usernames to see side-by-side metrics.</p></section>}
        </div>
      </>}
    </main>
    <footer className="shell footer"><span>DevScope · Built with React & TypeScript</span><span>Data from the public <a href="https://docs.github.com/en/rest" target="_blank" rel="noreferrer">GitHub REST API</a> · No login required</span></footer>
  </div>;
}

import Avatar from './Avatar';
import { summarize, formatNumber } from '../lib/analytics';
import type { Developer } from '../types';
export default function Comparison({ first, second }: {first:Developer;second:Developer}) {
  const a=summarize(first.repos), b=summarize(second.repos);
  const rows=[{name:'Public repositories',a:first.profile.public_repos,b:second.profile.public_repos},{name:'Followers',a:first.profile.followers,b:second.profile.followers},{name:'Following',a:first.profile.following,b:second.profile.following},{name:'Stars (analyzed)',a:a.stars,b:b.stars},{name:'Forks (analyzed)',a:a.forks,b:b.forks},{name:'Repositories analyzed',a:first.repos.length,b:second.repos.length}];
  return <section className="panel"><h3>Developer comparison</h3><p className="muted text-sm">Public metrics side by side. Not a ranking of developer ability.</p>
    {(first.truncated||second.truncated)&&<p className="notice mt-3">One or both profiles have incomplete repository coverage. Repository totals may not be comparable.</p>}
    <div className="grid grid-cols-2 gap-3 mt-5">{[first,second].map((dev,i)=><div className="compare-profile" key={i}><Avatar key={dev.profile.login} profile={dev.profile} className="h-12 w-12 rounded-full shrink-0"/><div className="min-w-0"><a className="repo-name" href={dev.profile.html_url} target="_blank" rel="noreferrer">@{dev.profile.login}</a><p className="muted text-xs truncate">{dev.profile.name}</p></div></div>)}</div>
    <div className="space-y-5 mt-6">{rows.map(row=>{const max=Math.max(row.a,row.b,1);return <div key={row.name}><div className="flex justify-between gap-2 text-sm"><strong title={String(row.a)}>{formatNumber(row.a)}</strong><span className="muted text-center">{row.name}</span><strong title={String(row.b)}>{formatNumber(row.b)}</strong></div><div className="grid grid-cols-2 gap-2 mt-2"><div className="bar-track flex justify-end"><div style={{width:row.a/max*100+'%',background:'#818cf8'}}/></div><div className="bar-track"><div style={{width:row.b/max*100+'%',background:'#2dd4bf'}}/></div></div></div>})}</div>
    <div className="grid grid-cols-2 gap-3 mt-5"><div className="compare-profile block"><p className="muted text-xs">Most common primary language</p><strong>{a.languages[0]?.name || 'None'}</strong></div><div className="compare-profile block"><p className="muted text-xs">Most common primary language</p><strong>{b.languages[0]?.name || 'None'}</strong></div></div>
  </section>;
}

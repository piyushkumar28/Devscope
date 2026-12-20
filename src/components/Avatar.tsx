import { useState } from 'react';
import type { Profile } from '../types';
export default function Avatar({ profile, className = '' }: {profile:Profile;className?:string}) {
  const [failed,setFailed]=useState(false);
  return profile.avatar_url && !failed ? <img className={className} src={profile.avatar_url} alt={profile.login+' avatar'} onError={()=>setFailed(true)}/> : <div className={className+' avatar-fallback'} role="img" aria-label={profile.login+' avatar unavailable'}>{profile.login.slice(0,2).toUpperCase()}</div>;
}

import { useEffect, useRef, useState } from 'react';
import type { Developer } from '../types';
import { getDeveloper } from './github';

export function useDeveloper() {
  const [data,setData]=useState<Developer|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  async function search(username:string, force=false) {
    controller.current?.abort();
    const current=new AbortController();
    controller.current=current;
    setLoading(true);setError('');setData(null);
    try {
      const result=await getDeveloper(username,current.signal,force);
      if (!current.signal.aborted) setData(result);
    } catch (e) {
      if (!current.signal.aborted) setError(e instanceof Error ? e.message : 'An unexpected error occurred.');
    } finally {
      if (!current.signal.aborted) setLoading(false);
    }
  }
  return {data,loading,error,search};
}

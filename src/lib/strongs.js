const base=import.meta.env?.BASE_URL||'/'
const caches=new WeakMap()
export async function fetchStrongs(ids,{request=globalThis.fetch}={}){
  if(!Array.isArray(ids)||!ids.length||ids.some(id=>! /^[HG][1-9]\d*$/.test(id)))throw Error('Invalid Strong\'s reference.')
  if(!caches.has(request))caches.set(request,new Map())
  const cache=caches.get(request)
  return Promise.all([...new Set(ids)].map(async id=>{
    const shard=`${id[0]}${Math.floor(Number(id.slice(1))/100)}`
    if(!cache.has(shard))cache.set(shard,(async()=>{
      const response=await request(`${base}bible/strongs/${shard}.json`,{signal:AbortSignal.timeout(10000)})
      if(!response.ok)throw Error('Unable to load this definition.')
      return response.json()
    })().catch(error=>{cache.delete(shard);throw error}))
    const entry=(await cache.get(shard))[id]
    if(!entry||typeof entry.lemma!=='string'||![entry.strongs_def,entry.derivation,entry.kjv_def].some(value=>typeof value==='string'&&value.trim()))throw Error('Definition unavailable.')
    return {id,...entry}
  }))
}

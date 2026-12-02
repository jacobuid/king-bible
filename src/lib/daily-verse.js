export const dailyVerseUrl='https://api.midvash.com/v1/votd?language=en&version=kjv'
export const utcToday=()=>new Date().toISOString().slice(0,10)
const cacheKey='king-bible:daily-verse:midvash:v1'
const hasText=value=>typeof value==='string'&&Boolean(value.trim())

export async function fetchDailyVerse(date=utcToday(),{request=globalThis.fetch,storage}={}){
  try{
    const cache=JSON.parse((storage??globalThis.localStorage)?.getItem(cacheKey)||'null')
    if(cache?.date===date&&cache.source==='midvash'&&cache.version==='KJV'&&hasText(cache.text)&&hasText(cache.reference)&&hasText(cache.copyright))return cache
  }catch{ /* Storage may be unavailable; the live source still works. */ }
  const response=await request(dailyVerseUrl,{headers:{Accept:'application/json'},cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw Error('The daily verse could not be loaded.')
  const payload=await response.json()
  if(payload.version!=='kjv'||!hasText(payload.text)||!hasText(payload.reference)||!hasText(payload.copyright))throw Error('The daily KJV verse could not be loaded.')
  const verse={date,text:payload.text.trim(),reference:payload.reference.trim(),version:'KJV',source:'midvash',copyright:payload.copyright.trim()}
  try{(storage??globalThis.localStorage)?.setItem(cacheKey,JSON.stringify(verse))}catch{}
  return verse
}

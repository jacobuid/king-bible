import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dailyVerseUrl,fetchDailyVerse} from '../src/lib/daily-verse.js'
const payload={version:'kjv',reference:'Matthew 5:16',text:'Let your light so shine before men.',copyright:'King James Version (KJV). Public Domain.'}
function memoryStorage(){const values=new Map();return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}}
const response=(value=payload)=>new Response(JSON.stringify(value))
test('requests the curated KJV feed and caches the same UTC day',async()=>{
 const storage=memoryStorage();let calls=0
 const request=async(url)=>{calls++;assert.equal(url,dailyVerseUrl);return response()}
 const first=await fetchDailyVerse('2026-12-01',{storage,request})
 assert.equal(first.source,'midvash');assert.equal(first.version,'KJV');assert.equal(first.copyright,payload.copyright)
 assert.deepEqual(await fetchDailyVerse('2026-12-01',{storage,request}),first);assert.equal(calls,1)
})
test('the next UTC date fetches the provider again',async()=>{
 const storage=memoryStorage();let calls=0
 const request=async()=>{calls++;return response()}
 await fetchDailyVerse('2026-12-01',{storage,request})
 const next=await fetchDailyVerse('2026-12-02',{storage,request})
 assert.equal(calls,2);assert.equal(next.date,'2026-12-02')
})
test('rejects another translation or malformed text instead of mislabeling KJV',async()=>{
 for(const value of [{...payload,version:'niv'},{...payload,text:''},{...payload,reference:null},{...payload,copyright:null}]){
  await assert.rejects(fetchDailyVerse('2026-12-01',{storage:memoryStorage(),request:async()=>response(value)}),/could not be loaded/)
 }
})
test('storage restrictions do not prevent loading the live feed',async()=>{
 const storage={getItem(){throw Error('Blocked')},setItem(){throw Error('Blocked')}}
 assert.equal((await fetchDailyVerse('2026-12-01',{storage,request:async()=>response()})).text,payload.text)
})
test('network and HTTP failures do not fabricate a verse',async()=>{
 await assert.rejects(fetchDailyVerse('2026-12-01',{storage:memoryStorage(),request:async()=>{throw Error('Offline')}}),/Offline/)
 await assert.rejects(fetchDailyVerse('2026-12-01',{storage:memoryStorage(),request:async()=>new Response('',{status:503})}),/could not be loaded/)
})

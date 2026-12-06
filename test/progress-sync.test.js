import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadCloudProgress,cloudSyncErrorMessage} from '../src/lib/progress-sync.js'

test('cloud loading reads authenticated valid progress and permits an empty account',async()=>{
 const data={completed:[1],startDate:'2026-12-01'}
 const result=await loadCloudProgress('https://example.test',async()=>'token',{request:async(url,options)=>{
  assert.equal(url,'https://example.test/api/progress')
  assert.equal(options.headers.Authorization,'Bearer token')
  assert.equal(options.signal.aborted,false)
  return Response.json(data)
 }})
 assert.deepEqual(result,data)
 assert.equal(await loadCloudProgress('https://example.test',async()=>'token',{request:async()=>Response.json(null)}),null)
})
test('a stalled token refresh times out without sending an unauthenticated request',async()=>{
 let requested=false
 await assert.rejects(loadCloudProgress('https://example.test',()=>new Promise(()=>{}),{timeoutMs:10,request:async()=>{requested=true}}),/timed out/)
 assert.equal(requested,false)
})
test('a stalled network request is aborted and offline responses reject promptly',async()=>{
 let signal
 await assert.rejects(loadCloudProgress('https://example.test',async()=>'token',{timeoutMs:10,request:async(url,options)=>{signal=options.signal;return new Promise(()=>{})}}),/timed out/)
 assert.equal(signal.aborted,true)
 for(const request of [async()=>{throw Error('Offline')},async()=>new Response('',{status:401}),async()=>Response.json({completed:'bad'})]){
  await assert.rejects(loadCloudProgress('https://example.test',async()=>'token',{request}))
 }
})

test('authentication failures retain their status for an actionable error popup',async()=>{
 await assert.rejects(loadCloudProgress('https://example.test',async()=>'token',{request:async()=>new Response('',{status:401})}),error=>{
  assert.equal(error.status,401)
  assert.match(cloudSyncErrorMessage(error),/King Auth credentials were rejected/)
  return true
 })
})

test('missing access pass never sends an anonymous progress request',async()=>{
 let sent=false
 await assert.rejects(loadCloudProgress('https://api.example',async()=>null,{request:async()=>{sent=true}}),{status:401})
 assert.equal(sent,false)
})

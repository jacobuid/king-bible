import {after,test} from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPair,exportJWK,SignJWT} from 'jose'
import worker from '../api/worker.js'

const origin='https://jacobuid.github.io'
const issuer='https://kingauth.app/api/browser'
const {privateKey,publicKey}=await generateKeyPair('EdDSA',{extractable:true})
const key={...await exportJWK(publicKey),kid:'test-key',alg:'EdDSA',use:'sig'}
const originalFetch=globalThis.fetch
let keyReads=0
globalThis.fetch=async(url,options)=>{
 keyReads++
 assert.equal(String(url),`${issuer}/jwks`,'Access passes must use signature verification, not the opaque-session endpoint')
 assert.equal(new Headers(options.headers).get('Origin'),origin)
 return Response.json({keys:[key]})
}
after(()=>{globalThis.fetch=originalFetch})
async function pass(overrides={}){
 const now=Math.floor(Date.now()/1000)
 return new SignJWT({iss:issuer,aud:origin,sub:'reader-one',sid:'session-one',iat:now,exp:now+1800,kind:'king-auth-access',user:{id:'reader-one',email:'test@example.test',emailVerified:true},session:{id:'session-one',createdAt:new Date((now-60)*1000).toISOString(),expiresAt:new Date((now+3600)*1000).toISOString()},...overrides}).setProtectedHeader({alg:'EdDSA',kid:'test-key'}).sign(privateKey)
}
function database(data){
 const calls=[]
 return {calls,prepare(query){return {bind(...values){calls.push({query,values});return {first:async()=>data===null?null:{data:JSON.stringify(data)},run:async()=>({success:true})}}}}}
}
function request(token,method='GET',body){return new Request('https://api.example.test/api/progress',{method,headers:{Origin:origin,Authorization:`Bearer ${token}`,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})}
test('signed access passes load only their own Cloudflare reading progress',async()=>{
 const data={completed:[1],startDate:'2026-12-01'}
 const DB=database(data)
 const response=await worker.fetch(request(await pass()),{WEB_ORIGINS:origin,DB})
 assert.equal(response.status,200);assert.deepEqual(await response.json(),data)
 assert.deepEqual(DB.calls[0].values,['reader-one'])
})
test('signed access passes save progress and awards to that user',async()=>{
 const DB=database(null),data={completed:[1],startDate:'2026-12-01',awards:[{year:2026,years:1,completedOn:'2026-12-01'}]}
 const response=await worker.fetch(request(await pass(),'PUT',data),{WEB_ORIGINS:origin,DB})
 assert.equal(response.status,200)
 assert.equal(DB.calls[0].values[0],'reader-one')
 assert.deepEqual(JSON.parse(DB.calls[0].values[1]).awards,data.awards)
})
test('invalid, expired, wrong-origin and unverified access passes cannot reach D1',async()=>{
 const now=Math.floor(Date.now()/1000)
 for(const token of ['invalid',await pass({aud:'https://other.example.test'}),await pass({iat:now-3600,exp:now-1800}),await pass({user:{id:'reader-one',emailVerified:false}})]){
  const DB=database(null)
  const response=await worker.fetch(request(token),{WEB_ORIGINS:origin,DB})
  assert.equal(response.status,401);assert.equal(DB.calls.length,0)
 }
})

test('signing keys are reused across API requests',async()=>{
 const DB=database(null),env={WEB_ORIGINS:origin,DB}
 await worker.fetch(request(await pass()),env)
 await worker.fetch(request(await pass()),env)
 assert.equal(keyReads,1)
})

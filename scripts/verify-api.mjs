import assert from 'node:assert/strict'

const base=process.env.API_URL?.replace(/\/$/,'')
if(!base)throw Error('API_URL is required')
let ready=false
for(let attempt=0;attempt<10;attempt++){
 try{
  const response=await fetch(`${base}/api/health`,{signal:AbortSignal.timeout(10000)})
  if(response.ok&&(await response.json()).ok){ready=true;break}
 }catch{}
 await new Promise(resolve=>setTimeout(resolve,2000))
}
assert.ok(ready,'API and database must be healthy')
const origin='https://jacobuid.github.io'
const anonymous=await fetch(`${base}/api/progress`,{headers:{Origin:origin},signal:AbortSignal.timeout(10000)})
assert.equal(anonymous.status,401,'Anonymous requests must not access saved progress')
const forbidden=await fetch(`${base}/api/progress`,{headers:{Origin:'https://example.com'},signal:AbortSignal.timeout(10000)})
assert.equal(forbidden.status,403,'Unapproved origins must be rejected')
const preflight=await fetch(`${base}/api/progress`,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'PUT'},signal:AbortSignal.timeout(10000)})
assert.equal(preflight.status,204)
assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),origin)
console.log('API health, database readiness, anonymous access rejection, and production CORS verified.')

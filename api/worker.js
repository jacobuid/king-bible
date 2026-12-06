import {createKingAuthVerifier} from '@jacobuid/king-auth/verifier'
import {validProgress} from '../src/lib/plan.js'
const verifiers=new Map()
function verifier(origin){
 let auth=verifiers.get(origin)
 if(!auth){
  auth=createKingAuthVerifier({origin,verification:'access-pass',allowLocalhost:origin==='http://localhost:5173'})
  verifiers.set(origin,auth)
 }
 return auth
}
export default {async fetch(request,env){
 if(new URL(request.url).pathname==='/api/health'&&request.method==='GET'){
  try{await env.DB.prepare('SELECT user_id FROM bible_progress LIMIT 1').all();return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({ok:false},{status:503,headers:{'Cache-Control':'no-store'}})}
 }
 const origin=request.headers.get('Origin');const allowed=(env.WEB_ORIGINS||'').split(',').map(s=>s.trim());
 if(!origin||!allowed.includes(origin))return new Response('Origin not allowed',{status:403})
 const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, PUT, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'}
 const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers})
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(new URL(request.url).pathname!=='/api/progress')return reply({error:'Not found'},404)
 try{
 const session=await verifier(origin).getSession(request)
 if(!session?.user?.id||!session.user.emailVerified)return reply({error:'Sign in with a verified King account.'},401)
 const id=session.user.id
 if(request.method==='GET'){const row=await env.DB.prepare('SELECT data FROM bible_progress WHERE user_id = ?').bind(id).first();return reply(row?JSON.parse(row.data):null)}
 if(request.method==='PUT'){
 if(Number(request.headers.get('Content-Length'))>16000)return reply({error:'Request too large'},413)
 const text=await request.text();if(text.length>16000)return reply({error:'Request too large'},413)
 let data;try{data=JSON.parse(text)}catch{return reply({error:'Invalid JSON'},400)}
 if(!validProgress(data))return reply({error:'Invalid reading progress'},400)
 const clean={completed:data.completed,startDate:data.startDate,planYears:data.planYears||1,planType:data.planType||'canonical',...(data.chapters?{chapters:data.chapters}:{}),...(data.awards?{awards:data.awards}:{})}
 await env.DB.prepare('INSERT INTO bible_progress(user_id,data) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=CURRENT_TIMESTAMP').bind(id,JSON.stringify(clean)).run();return reply({ok:true})
 }
 return reply({error:'Method not allowed'},405)
 }catch{return reply({error:'Unable to reach your saved progress. Please try again.'},503)}
}}

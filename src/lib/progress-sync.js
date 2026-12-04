import {validProgress} from './plan.js'

// Bound the entire operation, including token refresh, so a stalled connection
// cannot leave the local reading controls disabled indefinitely.
export async function loadCloudProgress(api,getAccessToken,{request=globalThis.fetch,timeoutMs=10000}={}){
  const controller=new AbortController()
  let timer
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Cloud progress timed out'))},timeoutMs)})
  try{
    return await Promise.race([deadline,(async()=>{
      const token=await getAccessToken()
      if(controller.signal.aborted)throw Error('Cloud progress timed out')
      const response=await request(`${api}/api/progress`,{headers:{Authorization:`Bearer ${token}`},signal:controller.signal})
      if(!response.ok)throw Error('Cloud progress unavailable')
      const cloud=await response.json()
      if(cloud!==null&&!validProgress(cloud))throw Error('Invalid cloud progress')
      return cloud
    })()])
  }finally{clearTimeout(timer)}
}

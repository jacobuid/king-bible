import {validProgress} from './plan.js'

export function cloudSyncErrorMessage(error){
  if(error?.status===401||error?.status===403)return 'Your King Auth credentials were rejected. Retry, or sign out and sign back in.'
  if(error?.status>=500)return 'The cloud sync service could not complete the request. Please retry.'
  if(error?.name==='TimeoutError'||error?.message?.includes('timed out'))return 'The cloud sync request timed out. Please check your connection and retry.'
  return 'The app could not connect to your saved account progress. Please retry.'
}

// Bound the entire operation, including token refresh, so a stalled connection
// cannot leave the local reading controls disabled indefinitely.
export async function loadCloudProgress(api,getAccessToken,{request=globalThis.fetch,timeoutMs=10000}={}){
  const controller=new AbortController()
  let timer
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Cloud progress timed out'))},timeoutMs)})
  try{
    return await Promise.race([deadline,(async()=>{
      const token=await getAccessToken()
      if(!token)throw Object.assign(Error('Sign in to sync your progress.'),{status:401})
      if(controller.signal.aborted)throw Error('Cloud progress timed out')
      const response=await request(`${api}/api/progress`,{headers:{Authorization:`Bearer ${token}`},signal:controller.signal})
      if(!response.ok)throw Object.assign(Error('Cloud progress unavailable'),{status:response.status})
      const cloud=await response.json()
      if(cloud!==null&&!validProgress(cloud))throw Error('Invalid cloud progress')
      return cloud
    })()])
  }finally{clearTimeout(timer)}
}

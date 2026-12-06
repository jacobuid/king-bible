import {useEffect,useRef,useState} from 'react'
import {Link,Navigate,useLocation,useNavigate} from 'react-router-dom'
import {chapterPath,pagePaths,resolveRoute} from './lib/routes'
import {useAuth,ProfileMenu} from '@jacobuid/king-auth'
import {BookOpen,House,ChartNoAxesColumnIncreasing,Settings,CalendarDays,Layers,ChevronRight,Sun} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {Card} from '@/components/ui/card'
import {Progress} from '@/components/ui/progress'
import {ProgressAwards} from './components/progress-awards'
import {today,getPlan,changePlanYears,changePlanType,statistics,validProgress,emptyProgress,completedChapters} from './lib/plan'
import {useTextSize, textSizes} from './lib/text-size'
import {AuthGate} from './components/auth-gate'
import {Brand} from './components/brand'
import {useAppearance} from './lib/use-appearance'
import {AppearanceSettings} from './components/appearance-settings'
import {SettingsPanels} from './components/settings-panels'
import {planPace} from './lib/calendar'
import {loadCloudProgress,cloudSyncErrorMessage} from './lib/progress-sync'
import {CloudSyncError} from './components/cloud-sync-error'
import {useBottomNavHeight} from './lib/use-bottom-nav-height'
import {loadReadingPosition,saveReadingPosition} from './lib/reading-position'
import {TextSizeControl} from './components/text-size-control'
import {PlanPage} from './components/plan-page'
import {BibleReader} from './components/bible-reader'

const navigation=[['Plan',House],['Bible',BookOpen],['Progress',ChartNoAxesColumnIncreasing],['Settings',Settings]]
const api=import.meta.env.VITE_API_URL?.replace(/\/$/,'')
function load(key){try{const value=JSON.parse(localStorage.getItem(key));return validProgress(value)?value:emptyProgress()}catch{return emptyProgress()}}
export default function App(){
 const auth=useAuth()
 const url=useLocation()
 const [appearance,setAppearance]=useAppearance()
 const [textSize,setTextSize]=useTextSize()
 if(url.pathname==='/'||(url.pathname==='/signin'&&auth.isSignedIn))return <Navigate to="/plan" replace/>
 return <div className="typeset typeset-app" style={{'--app-text-scale':textSizes[textSize].scale}}>
   <AuthGate auth={auth}><SignedInApp key={auth.user?.id} auth={auth} textSize={textSize} setTextSize={setTextSize} appearance={appearance} setAppearance={setAppearance}/></AuthGate>
 </div>
}
function SignedInApp({auth,textSize,setTextSize,appearance,setAppearance}){
 const bottomNavRef=useRef(null)
 useBottomNavHeight(bottomNavRef)
 const url=useLocation(),navigate=useNavigate()
 const route=resolveRoute(url.pathname),tab=route?.tab||'NotFound'
 const lastReading=useRef(null)
 if(!lastReading.current)lastReading.current=loadReadingPosition(auth.user.id)
 const reading=tab==='Bible'&&url.pathname==='/bible'?lastReading.current:route?.reading||lastReading.current
 useEffect(()=>{if(tab==='Bible'){lastReading.current=reading;saveReadingPosition(auth.user.id,reading)}},[url.pathname,auth.user.id])
 useEffect(()=>{window.scrollTo({top:0,behavior:'auto'});document.title=tab==='Bible'?reading.book+' '+reading.chapter+' · King Bible':tab+' · King Bible'},[url.pathname])
 const setTab=name=>navigate(name==='Bible'?chapterPath(reading):pagePaths[name])
 const openReading=next=>navigate(chapterPath(next))
 const menuPath=name=>name==='Bible'?chapterPath(reading):pagePaths[name]
 const key=`king-bible:v1:${auth.user.id}`
 // Remount account-bound state so one user's draft never appears in another account.
 return <div className={`app ${tab==='Plan'?'plan-active':''}`}><aside className="sidebar"><div className="sidebar-wordmark"><Brand/></div><div className="sidebar-compact-brand"><Brand compact/></div><h2>Bible Reading<br/>Checklist</h2><p className="muted">Your daily walk in the Word.</p><nav aria-label="Main navigation">{navigation.map(([name,Icon])=><Link key={name} to={menuPath(name)} className={tab===name?'active':''} aria-current={tab===name?'page':undefined}><Icon/><span>{name}</span></Link>)}</nav><div className="sidebar-note"><Sun/><p>A little time in the Word.<br/><strong>A little closer, every day.</strong></p></div><div className="sidebar-footer"><small>YOUR DAILY WALK, SIMPLIFIED</small></div></aside><main><header className="app-topbar"><Brand compact/><ProfileMenu className="header-profile" triggerClassName="header-profile-trigger" menuClassName="header-profile-menu" dialogClassName="profile-account-modal" accountClassName="profile-account-content"/></header><Workspace key={key} storageKey={key} auth={auth} tab={tab} setTab={setTab} reading={reading} onRead={openReading} textSize={textSize} setTextSize={setTextSize} appearance={appearance} setAppearance={setAppearance}/>{tab!=='Plan'&&<footer className="page-footer"><BookOpen size={15}/><span>One day at a time. Every chapter matters.</span></footer>}</main><nav ref={bottomNavRef} className="bottom-nav" aria-label="Mobile navigation">{navigation.map(([name,Icon])=><Link key={name} to={menuPath(name)} className={tab===name?'active':''} aria-current={tab===name?'page':undefined}><Icon/><span>{name}</span></Link>)}</nav></div>
}
function Workspace({storageKey,auth,tab,setTab,reading,onRead,textSize,setTextSize,appearance,setAppearance}){
 const [data,setData]=useState(()=>load(storageKey));const [message,setMessage]=useState('Saved on this device');const [ready,setReady]=useState(false);const [cloudReady,setCloudReady]=useState(false);const [syncError,setSyncError]=useState(null);const [dirty,setDirty]=useState(false);const [reload,setReload]=useState(0);const [saveAttempt,setSaveAttempt]=useState(0);const [storageError,setStorageError]=useState(false);const queue=useRef(Promise.resolve())
 useEffect(()=>{let active=true;setReady(false);setCloudReady(false);if(!api||!auth.isSignedIn){setCloudReady(true);setReady(true);return}setMessage('Loading cloud progress…');(async()=>{try{const cloud=await loadCloudProgress(api,()=>auth.getAccessToken());if(active){let pending=false;try{pending=localStorage.getItem(storageKey+':pending')==='true'}catch{}if(pending)setDirty(true);else if(cloud)setData(cloud);else setDirty(true);setCloudReady(true);setReady(true);setMessage('Cloud progress loaded');setSyncError(null)}}catch(error){if(active){setReady(true);setMessage('Cloud sync unavailable. Changes are saved on this device; retry to sync.');setSyncError(cloudSyncErrorMessage(error))}}})();return()=>{active=false}},[storageKey,auth.isSignedIn,reload])
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(data));setStorageError(false)}catch{setStorageError(true)}},[data,storageKey])
 useEffect(()=>{if(!dirty||!ready||!cloudReady)return;if(!api||!auth.isSignedIn){setMessage('Saved on this device');setDirty(false);return}let active=true;const timer=setTimeout(()=>{setMessage('Saving progress…');queue.current=queue.current.catch(()=>{}).then(async()=>{const token=await auth.getAccessToken();if(!token)throw Object.assign(Error('Sign in to sync your progress.'),{status:401});const res=await fetch(`${api}/api/progress`,{method:'PUT',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)});if(!res.ok)throw Object.assign(Error('Cloud save failed'),{status:res.status});if(active){setSyncError(null);setMessage('Saved to your King account');setDirty(false);try{localStorage.removeItem(storageKey+':pending')}catch{}}}).catch(error=>{if(active){setMessage('Cloud save failed. Device copy saved; retry to sync.');setSyncError(cloudSyncErrorMessage(error))}})},500);return()=>{active=false;clearTimeout(timer)}},[data,dirty,ready,cloudReady,auth.isSignedIn,saveAttempt])
 useEffect(()=>{if(!ready||cloudReady||!api)return;const retry=()=>setReload(value=>value+1);window.addEventListener('online',retry);window.addEventListener('focus',retry);return()=>{window.removeEventListener('online',retry);window.removeEventListener('focus',retry)}},[ready,cloudReady])
 const change=next=>{try{localStorage.setItem(storageKey+':pending','true')}catch{}setData(next);setDirty(true)}
 const planYears=data.planYears||1;const planType=data.planType||'canonical';const plan=getPlan(planYears,planType);const totalDays=plan.length
 const next=plan.find(d=>!data.completed.includes(d.day));const stats=statistics(data.completed,data.chapters,planYears,planType);const pace=planPace(today(),data.startDate,totalDays,data.completed.length)
 const totalChapters=completedChapters(data).size
 return <div className={`content ${tab==='Plan'?'plan-content':''}`}><CloudSyncError error={syncError} onDismiss={()=>setSyncError(null)} onRetry={()=>{setSyncError(null);if(cloudReady)setSaveAttempt(n=>n+1);else setReload(n=>n+1)}}/>
 {tab==='Progress'&&<><Card className="year-card"><div className="ring" style={{'--progress':`${stats.total*3.6}deg`}} role="img" aria-label={`${stats.total}% complete`}><div><strong>{stats.total}<span>%</span></strong><small>COMPLETE</small></div></div><div className="year-copy"><span className="eyebrow">EVERY DAY IS A NEW BEGINNING</span><h2>Plan Progress</h2><p><strong>{data.completed.length}</strong> of {totalDays} days completed</p><Progress value={stats.total} aria-label="Year progress"/><small>{data.completed.length===totalDays?'You’ve completed your journey. Well done!':'Keep going. You’re building something beautiful.'}</small></div></Card><div className="quick-stats"><Card><CalendarDays/><div><small>PLAN PACE</small><strong>{pace}</strong></div></Card><Card className="next-reading" onClick={()=>setTab('Plan')}><BookOpen/><div><small>NEXT READING</small><strong>{next?.label||'All readings complete'}</strong></div><Button variant="ghost" size="icon" aria-label="Open reading plan" onClick={()=>setTab('Plan')}><ChevronRight/></Button></Card></div><div className="section-title"><h2>Progress by Testament</h2><span>{totalChapters.toLocaleString()} / 1,189 chapters</span></div><div className="testaments">{[['Old Testament',stats.old,BookOpen,'39 books · The foundation of our faith'],['New Testament',stats.new,BookOpen,'27 books · The life and love of Jesus'],['Total',stats.total,Layers,'66 books · One unfolding story']].map(([name,value,Icon,description])=><Card key={name} className={`testament ${name==='Total'?'total':''}`}><div className="book-icon"><Icon/></div><div><div className="testament-title"><h3>{name}</h3><strong>{value}%</strong></div><p>{description}</p><Progress value={value} aria-label={`${name} progress`}/></div></Card>)}</div><ProgressAwards awards={data.awards}/><div className="verse"><span>“</span><blockquote>Your word is a lamp to my feet<br/>and a light to my path.<cite>PSALM 119:105</cite></blockquote></div></>}
 {tab==='Plan'&&<><PlanPage data={data} onChange={change} onRead={onRead} disabled={!ready||auth.isLoading}/>{(storageError||message.includes('retry'))&&<div className="plan-save-status"><p role="alert" className="muted">{storageError?'Device storage unavailable':message}</p>{message.includes('retry')&&<Button variant="outline" onClick={()=>cloudReady?setSaveAttempt(n=>n+1):setReload(n=>n+1)}>Retry cloud sync</Button>}</div>}</>}
 {tab==='Bible'&&<BibleReader reading={reading} onNavigate={onRead}/>}
 {tab==='NotFound'&&<Card className="settings-card"><h1>Page not found</h1><p className="muted">That page or Bible chapter does not exist.</p><Button onClick={()=>setTab('Plan')}>Open plan</Button></Card>}
 {tab==='Settings'&&<>{message.includes('retry')&&<div className="settings-sync-error" role="status"><p className="muted">{message}</p><Button variant="outline" onClick={()=>cloudReady?setSaveAttempt(n=>n+1):setReload(n=>n+1)}>Retry sync</Button></div>}<SettingsPanels appearance={<AppearanceSettings appearance={appearance} onChange={setAppearance}><div className="text-settings"><TextSizeControl value={textSize} onChange={setTextSize}/><p className="text-preview">Your word is a lamp to my feet and a light to my path.</p></div></AppearanceSettings>} plan={<Card className="settings-card"><h3><CalendarDays size={21}/> Your reading plan</h3><label className="field" htmlFor="plan-type">Plan<select id="plan-type" value={planType} disabled={!ready} onChange={e=>change(changePlanType(data,e.target.value))} aria-describedby="plan-type-help"><option value="canonical">Canonical</option><option value="chronological">Chronological</option></select></label><p id="plan-type-help" className="muted fineprint">{planType==='chronological'?'Approximate historical order, keeping whole chapters together.':'Read in the order the books appear in the Bible.'}</p><label className="field" htmlFor="plan-length">Plan length<select id="plan-length" value={planYears} disabled={!ready} onChange={e=>change(changePlanYears(data,Number(e.target.value)))} aria-describedby="plan-length-help"><option value="1">1 year · 365 days</option><option value="2">2 years · 730 days</option><option value="3">3 years · 1,095 days</option></select></label><p id="plan-length-help" className="muted fineprint">Changing the plan or pace keeps all your checked chapters and redistributes the daily readings.</p><label className="field">Start date<input type="date" value={data.startDate} disabled={!ready} onChange={e=>{if(e.target.value)change({...data,startDate:e.target.value})}}/></label></Card>}/></>}
 </div>
}


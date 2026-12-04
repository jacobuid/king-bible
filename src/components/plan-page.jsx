import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Check,ChevronLeft,ChevronRight} from 'lucide-react'
import {Card} from './ui/card'
import {Button} from './ui/button'
import {Checkbox} from './ui/checkbox'
import {getPlan,planName,today,completedChapters,toggleChapter} from '../lib/plan'
import {dateForDay,planDay,daysForDate} from '../lib/calendar'
import {fetchDailyVerse,utcToday} from '../lib/daily-verse'
import {DailyVerseCard} from './daily-verse-card'

const formatDate = (date,options) => new Intl.DateTimeFormat('en-US',{...options,timeZone:'UTC'}).format(new Date(`${date}T00:00:00Z`))

export function PlanPage({data,onChange,onRead,disabled}) {
  const plan=getPlan(data.planYears,data.planType)
  const totalDays=plan.length
  const clampDay=day=>Math.max(1,Math.min(totalDays,day))
  const [selectedDay,setSelectedDay]=useState(()=>clampDay(planDay(today(),data.startDate)))
  const [currentDate,setCurrentDate]=useState(today)
  const [compactCalendar,setCompactCalendar]=useState(()=>window.matchMedia('(max-width: 480px)').matches)
  useEffect(()=>{
    const media=window.matchMedia('(max-width: 480px)')
    const update=()=>setCompactCalendar(media.matches)
    update();media.addEventListener('change',update)
    return()=>media.removeEventListener('change',update)
  },[])
  const [verseDate,setVerseDate]=useState(utcToday)
  const [verse,setVerse]=useState(null),[verseError,setVerseError]=useState(''),[verseRetry,setVerseRetry]=useState(0)
  // Refresh the daily verse if a reader leaves the app open overnight.
  useEffect(()=>{
    const update=()=>{setCurrentDate(today());setVerseDate(utcToday())}
    const online=()=>{update();setVerseRetry(value=>value+1)}
    const timer=setInterval(update,60000)
    window.addEventListener('focus',update);window.addEventListener('online',online)
    return()=>{clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener('online',online)}
  },[])
  useEffect(()=>{
    let active=true
    setVerse(null);setVerseError('')
    fetchDailyVerse(verseDate).then(value=>{if(active)setVerse(value)}).catch(()=>{if(active)setVerseError('Unable to load today’s verse. Check your connection and try again.')})
    return()=>{active=false}
  },[verseDate,verseRetry])
  useEffect(()=>setSelectedDay(clampDay(planDay(today(),data.startDate))),[data.startDate,totalDays])
  const selectedDate=dateForDay(clampDay(selectedDay),data.startDate)
  const dayCount=compactCalendar?5:7
  const week=daysForDate(selectedDate,data.startDate,totalDays,dayCount)
  const calendarRef=useRef(null)
  const calendarPages=useRef([])
  const previous=week[0].day>1?daysForDate(dateForDay(week[0].day-1,data.startDate),data.startDate,totalDays,dayCount):null
  const next=week[week.length-1].day<totalDays?daysForDate(dateForDay(week[week.length-1].day+1,data.startDate),data.startDate,totalDays,dayCount):null
  const pages=[previous,week,next].filter(Boolean)
  calendarPages.current=pages
  useLayoutEffect(()=>{
    const track=calendarRef.current
    track.scrollLeft=previous?track.clientWidth:0
  },[week[0].date,dayCount,data.startDate,totalDays])
  useEffect(()=>{
    const track=calendarRef.current
    let timer
    const settle=()=>{
      const page=calendarPages.current[Math.round(track.scrollLeft/track.clientWidth)]
      if(page)setSelectedDay(day=>page.some(entry=>entry.day===day)?day:Math.max(1,Math.min(totalDays,page[0].day)))
    }
    const scroll=()=>{clearTimeout(timer);timer=setTimeout(settle,200)}
    const event='onscrollend' in track?'scrollend':'scroll'
    track.addEventListener(event,event==='scrollend'?settle:scroll)
    return()=>{clearTimeout(timer);track.removeEventListener(event,event==='scrollend'?settle:scroll)}
  },[totalDays])
  const visibleDay=clampDay(selectedDay)
  const readings=plan[visibleDay-1].readings
  const read=completedChapters(data)
  return <section className="plan-page" aria-label="Reading plan">
    <DailyVerseCard verse={verse} error={verseError} onRetry={()=>setVerseRetry(value=>value+1)}/>
    <Card className="week-card">
      <div className="week-heading"><div><h1>Your {planName(data.planYears||1)} plan</h1><p className="muted">{data.planType==='chronological'?'Chronological order · Approximate historical sequence.':'Canonical order · From Genesis to Revelation.'}</p></div></div>
      <nav className="week-calendar" aria-label="Plan calendar">
        <Button variant="outline" size="icon" aria-label={compactCalendar?'Previous five days':'Previous week'} disabled={week[0].date<=data.startDate} onClick={()=>setSelectedDay(clampDay(selectedDay-dayCount))}><ChevronLeft/></Button>
        <div className="week-track" ref={calendarRef}>{pages.map(page=><div key={page[0].date} className="week-days" style={{gridTemplateColumns:`repeat(${dayCount},minmax(0,1fr))`}}>{page.map(entry=><button key={entry.date} className={`week-day ${entry.day===selectedDay?'selected':''}`} disabled={!entry.inPlan} onClick={()=>setSelectedDay(entry.day)} aria-pressed={entry.day===selectedDay} aria-label={`${formatDate(entry.date,{weekday:'long',month:'long',day:'numeric'})}${entry.inPlan?`, day ${entry.day}${data.completed.includes(entry.day)?', completed':''}`:', outside plan'}`}>
          <strong>{formatDate(entry.date,{weekday:'short'})}</strong><span>{formatDate(entry.date,{month:'short',day:'numeric'})}</span><span className={`calendar-completion ${data.completed.includes(entry.day)?'is-complete':''}`} aria-hidden="true">{data.completed.includes(entry.day)&&<Check/>}</span>
        </button>)}</div>)}</div>
        <Button variant="outline" size="icon" aria-label={compactCalendar?'Next five days':'Next week'} disabled={week[week.length-1].date>=dateForDay(totalDays,data.startDate)} onClick={()=>setSelectedDay(clampDay(selectedDay+dayCount))}><ChevronRight/></Button>
      </nav>
      <div className="selected-day-caption"><span>Day {visibleDay} of {totalDays} · {formatDate(selectedDate,{month:'long',day:'numeric',year:'numeric'})}</span><button onClick={()=>setSelectedDay(clampDay(planDay(currentDate,data.startDate)))}>Today</button></div>
    </Card>
    <section key={selectedDate} className="day-chapters" aria-label={`Readings for ${selectedDate}`} aria-live="polite">
      {readings.map(reading=><Card className={`chapter-reading ${read.has(reading.id)?'is-complete':''}`} key={reading.id}>
        <Checkbox id={`chapter-${reading.id}`} aria-label={`Mark ${reading.book} chapter ${reading.chapter} complete`} checked={read.has(reading.id)} disabled={disabled} onCheckedChange={()=>onChange(toggleChapter(data,reading.id))}/>
        <button className="chapter-reading-open" onClick={()=>onRead(reading)} aria-label={`Read ${reading.book} chapter ${reading.chapter}`}><span><small>{reading.book}</small><strong>Chapter {reading.chapter}</strong></span><ChevronRight aria-hidden="true"/></button>
      </Card>)}
    </section>
  </section>
}

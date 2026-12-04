import {useLayoutEffect,useRef} from 'react'
import {Card} from './ui/card'
import {Button} from './ui/button'

export function DailyVerseCard({verse,error,onRetry}) {
  const cardRef=useRef(null)
  const contentRef=useRef(null)
  const textRef=useRef(null)
  useLayoutEffect(()=>{
    if(!verse)return
    const card=cardRef.current,content=contentRef.current,text=textRef.current
    let frame=0,active=true
    function fit(){
      if(!active||!content.clientWidth||!content.clientHeight)return
      // Measure the complete quotation, including its reference, against the panel.
      let low=1,high=36
      for(let i=0;i<12;i++){
        const size=(low+high)/2
        text.style.fontSize=`${size}px`
        if(content.scrollHeight<=content.clientHeight)low=size;else high=size
      }
      text.style.fontSize=`${Math.floor(low*10)/10}px`
    }
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)}
    const observer=new ResizeObserver(schedule)
    observer.observe(card)
    observer.observe(content)
    fit()
    document.fonts?.ready.then(()=>{if(active)schedule()})
    return()=>{active=false;cancelAnimationFrame(frame);observer.disconnect()}
  },[verse?.text,verse?.reference])
  return <Card ref={cardRef} className="daily-verse" aria-labelledby="daily-verse-heading">
    <div className="daily-verse-heading"><h2 id="daily-verse-heading">Verse of the day</h2><span className="verse-quote" aria-hidden="true">“</span></div>
    <div ref={contentRef} className="daily-verse-content">
      {verse?<blockquote><p ref={textRef} className="verse-text">{verse.text}</p><cite>{verse.reference} <span>· KJV</span></cite></blockquote>:error?<div role="alert"><p>{error}</p><Button variant="outline" onClick={onRetry}>Try again</Button></div>:<p role="status" className="muted">Loading today’s verse…</p>}
    </div>
  </Card>
}

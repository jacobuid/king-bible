import {useLayoutEffect,useRef} from 'react'
import {Card} from './ui/card'
import {Button} from './ui/button'

export function DailyVerseCard({verse,error,onRetry}) {
  const cardRef=useRef(null)
  const textRef=useRef(null)

  useLayoutEffect(()=>{
    if(!verse){if(cardRef.current)cardRef.current.style.minHeight='';return}
    const card=cardRef.current, text=textRef.current
    let frame=0,active=true
    function fit(){
      if(!active||!card.clientWidth)return
      const styles=getComputedStyle(card),base=parseFloat(styles.fontSize)
      const quote=card.querySelector('.verse-quote'),cite=card.querySelector('cite')
      const block=card.querySelector('blockquote')
      const outside=parseFloat(styles.paddingTop)+parseFloat(styles.paddingBottom)
        +quote.getBoundingClientRect().height+parseFloat(getComputedStyle(block).marginTop)
        +cite.getBoundingClientRect().height+parseFloat(getComputedStyle(cite).marginTop)
      const target=Math.max(base*14,Math.min(window.innerWidth*.22,base*18))
      let low=base*1.125,high=base*2.25
      text.style.fontSize=`${low}px`
      // Grow the card rather than shrinking below the reader's preferred size.
      const height=Math.max(target,outside+text.scrollHeight+2)
      card.style.minHeight=`${Math.ceil(height)}px`
      const budget=height-outside
      for(let i=0;i<10;i++){
        const middle=(low+high)/2
        text.style.fontSize=`${middle}px`
        if(text.scrollHeight<=budget)low=middle;else high=middle
      }
      text.style.fontSize=`${Math.floor(low*10)/10}px`
    }
    function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)}
    fit()
    const observer=new ResizeObserver(schedule)
    observer.observe(card)
    observer.observe(card.querySelector('cite'))
    window.addEventListener('resize',schedule)
    document.fonts?.ready.then(()=>{if(active)schedule()})
    return()=>{active=false;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule)}
  },[verse?.text,verse?.reference])

  return <Card ref={cardRef} className="daily-verse" aria-label="Verse of the day">
    <span className="verse-quote" aria-hidden="true">“</span>
    {verse?<blockquote><p ref={textRef} className="verse-text">{verse.text}</p><cite>{verse.reference} <span>· KJV</span><span className="daily-verse-credit">{verse.copyright} <a href="https://api.midvash.com" target="_blank" rel="noreferrer">Midvash</a></span></cite></blockquote>:error?<div role="alert"><p>{error}</p><Button variant="outline" onClick={onRetry}>Try again</Button></div>:<p role="status" className="muted">Loading today’s verse…</p>}
  </Card>
}

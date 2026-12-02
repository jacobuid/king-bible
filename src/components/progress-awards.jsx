import {Award} from 'lucide-react'
import {Dialog} from 'radix-ui'
import {useSearchParams} from 'react-router-dom'
import {Button} from './ui/button'
import {awardRange} from '../lib/awards'

const base=import.meta.env.BASE_URL
const metals={1:'Gold',2:'Silver',3:'Bronze'}
const artworkYears=[2026,2027,2028,2029,2030]
export function ProgressAwards({awards=[]}){
  const [params,setParams]=useSearchParams()
  const preview=params.get('previewAwards')==='1'
  const visibleAwards=preview?[1,2,3].map(years=>({year:2026,years,completedOn:'2026-12-02'})):awards
  const years=[...new Set(visibleAwards.map(award=>award.year))].sort((a,b)=>a-b)
  function togglePreview(){const next=new URLSearchParams(params);if(preview)next.delete('previewAwards');else next.set('previewAwards','1');setParams(next,{replace:true,preventScrollReset:true})}
  return <section className="progress-awards" aria-labelledby="awards-heading">
    <h2 id="awards-heading">Reading awards</h2>
    <p className="muted">Complete your whole Bible plan to earn its badge.</p>
    {preview&&<Button variant="outline" className="award-preview-toggle" onClick={togglePreview}>Show my awards</Button>}
    {preview&&<p className="award-preview-note muted" role="status">Preview with three sample earned badges. Your saved progress is unchanged.</p>}
    {years.map(year=><section className="award-year" key={year} aria-label={`${year} awards`}>
      <h3>{year}</h3>
      <div className="award-grid">{[1,2,3].filter(duration=>visibleAwards.some(award=>award.year===year&&award.years===duration)).map(duration=>{
        const earned=visibleAwards.find(award=>award.year===year&&award.years===duration)
        const range=awardRange(year,duration)
        return <figure className={`reading-award ${earned?'is-earned':'is-locked'}`} key={duration}>
          {earned?<><div className="award-artwork">{artworkYears.includes(year)?<img src={`${base}images/awards/${year}-${duration}-year.png`} alt={`${metals[duration]} ${duration}-year Bible completion badge, ${range}`} width="256" height="256" loading="lazy"/>:<Award aria-hidden="true"/>}</div><figcaption><strong>{duration}-year plan</strong><span>{range}</span><small>Earned</small></figcaption></>:<div className="award-placeholder" role="img" aria-label="Unearned award"/>}
        </figure>
      })}</div>
    </section>)}
    <Dialog.Root>
      <Dialog.Trigger asChild><button type="button" className="award-placeholder" aria-label="How reading awards work"><span aria-hidden="true">?</span></button></Dialog.Trigger>
      <Dialog.Portal container={typeof document==='undefined'?undefined:document.querySelector('.typeset-app')}>
        <Dialog.Overlay className="award-dialog-overlay"/>
        <Dialog.Content className="award-dialog">
          <header><Dialog.Title>Reading awards</Dialog.Title><Dialog.Description>Celebrate completing the whole Bible.</Dialog.Description></header>
          <div className="award-dialog-body">
            <p>Check off every chapter in your selected plan to earn a badge.</p>
            <ul className="award-example-list">{[1,2,3].map(duration=><li key={duration}><img src={`${base}images/awards/2026-${duration}-year.png`} width="64" height="64" alt={`${metals[duration]} ${duration}-year award example`}/><span>{duration}-year plan: {metals[duration].toLowerCase()}</span></li>)}</ul>
            <p>Your badge shows the completion year or year range. For example, a two-year badge earned in 2030 reads 2029–2030.</p>
            <p>Earned badges stay in your collection when you change plans. New badges are revealed as you earn them.</p>
          </div>
          <footer><Dialog.Close asChild><Button>Close</Button></Dialog.Close></footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </section>
}

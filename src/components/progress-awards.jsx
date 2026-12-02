import {Award,LockKeyhole} from 'lucide-react'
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
  const years=[...new Set([...artworkYears,...visibleAwards.map(award=>award.year)])].sort((a,b)=>a-b)
  function togglePreview(){const next=new URLSearchParams(params);if(preview)next.delete('previewAwards');else next.set('previewAwards','1');setParams(next,{replace:true,preventScrollReset:true})}
  return <section className="progress-awards" aria-labelledby="awards-heading">
    <h2 id="awards-heading">Reading awards</h2>
    <p className="muted">Complete your whole Bible plan to earn its badge.</p>
    <Button variant="outline" className="award-preview-toggle" onClick={togglePreview}>{preview?'Show my awards':'Preview badges'}</Button>
    {preview&&<p className="award-preview-note muted" role="status">Preview with three sample earned badges. Your saved progress is unchanged.</p>}
    {years.map(year=><section className="award-year" key={year} aria-label={`${year} awards`}>
      <h3>{year}</h3>
      <div className="award-grid">{[1,2,3].map(duration=>{
        const earned=visibleAwards.find(award=>award.year===year&&award.years===duration)
        const range=awardRange(year,duration)
        return <figure className={`reading-award ${earned?'is-earned':'is-locked'}`} key={duration}>
          <div className="award-artwork">{artworkYears.includes(year)?<img src={`${base}images/awards/${year}-${duration}-year.png`} alt={`${metals[duration]} ${duration}-year Bible completion badge, ${range}`} width="256" height="256" loading="lazy"/>:<Award aria-hidden="true"/>}</div>
          <figcaption><strong>{duration}-year plan</strong><span>{range}</span><small>{earned?'Earned':<><LockKeyhole size={12} aria-hidden="true"/> Not earned yet</>}</small></figcaption>
        </figure>
      })}</div>
    </section>)}
  </section>
}

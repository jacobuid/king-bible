import {Award,LockKeyhole} from 'lucide-react'
import {awardRange} from '../lib/awards'

const base=import.meta.env.BASE_URL
const metals={1:'Gold',2:'Silver',3:'Bronze'}
const artworkYears=[2026,2027,2028,2029,2030]
export function ProgressAwards({awards=[]}){
  const years=[...new Set([...artworkYears,...awards.map(award=>award.year)])].sort((a,b)=>a-b)
  return <section className="progress-awards" aria-labelledby="awards-heading">
    <h2 id="awards-heading">Reading awards</h2>
    <p className="muted">Complete your whole Bible plan to earn its badge.</p>
    {years.map(year=><section className="award-year" key={year} aria-label={`${year} awards`}>
      <h3>{year}</h3>
      <div className="award-grid">{[1,2,3].map(duration=>{
        const earned=awards.find(award=>award.year===year&&award.years===duration)
        const range=awardRange(year,duration)
        return <figure className={`reading-award ${earned?'is-earned':'is-locked'}`} key={duration}>
          <div className="award-artwork">{artworkYears.includes(year)?<img src={`${base}images/awards/${year}-${duration}-year.png`} alt={`${metals[duration]} ${duration}-year Bible completion badge, ${range}`} width="256" height="256" loading="lazy"/>:<Award aria-hidden="true"/>}</div>
          <figcaption><strong>{duration}-year plan</strong><span>{range}</span><small>{earned?'Earned':<><LockKeyhole size={12} aria-hidden="true"/> Not earned yet</>}</small></figcaption>
        </figure>
      })}</div>
    </section>)}
  </section>
}

import {useEffect,useRef,useState} from 'react'
import {BookOpen,ChevronLeft,ChevronRight} from 'lucide-react'
import {Card} from './ui/card'
import {Button} from './ui/button'
import {PassagePanel} from './passage-panel'
import {VerseNoteDrawer} from './verse-note-drawer'
import {StudyScripture} from './study-scripture'
import {translations,fetchChapter,normalizeReading,adjacentChapter} from '../lib/bible'

export function BibleReader({reading,onNavigate}) {
  const location=normalizeReading(reading)
  const [translation,setTranslation]=useState(()=>{try{const saved=localStorage.getItem('king-bible:translation');return translations.some(item=>item.id===saved)?saved:'eng_kjv'}catch{return 'eng_kjv'}})
  useEffect(()=>{try{localStorage.setItem('king-bible:translation',translation)}catch{}},[translation])
  const loadKey=`${translation}:${location.book}:${location.chapter}`
  const [loaded,setResult]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0)
  const result=loaded?.key===loadKey?loaded.data:null
  const chapterRef=useRef(null)
  useEffect(()=>{
    let active=true
    setLoading(true);setError('');setResult(null)
    fetchChapter(location,translation).then(data=>{if(active){setResult({key:loadKey,data});setLoading(false)}}).catch(()=>{if(active){setLoading(false);setError('Unable to load this chapter. Check your connection and try again.')}})
    return()=>{active=false}
  },[location.book,location.chapter,translation,retry])
  function go(next){if(!next)return;onNavigate(next);requestAnimationFrame(()=>chapterRef.current?.scrollIntoView({block:'start',behavior:'auto'}))}
  const previous=adjacentChapter(location,-1),next=adjacentChapter(location,1)
  return <section className="bible-reader" aria-label="Bible reader">
    <div className="bible-heading"><BookOpen aria-hidden="true"/><div><h1>The Bible</h1></div></div>
    <label className="field bible-translation" htmlFor="bible-translation">Translation<select id="bible-translation" value={translation} onChange={event=>setTranslation(event.target.value)}>{translations.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
    <div className="bible-layout"><div className="bible-reading-panel" ref={chapterRef}>
      <PassagePanel reading={location} onSelect={go}/>
      <Card className="scripture-card" aria-busy={loading}><div className="scripture-heading"><div><h2>{location.book} {location.chapter}</h2><p className="muted">{translations.find(item=>item.id===translation).label}</p></div></div>
        {loading&&<p role="status" className="muted">Loading chapter…</p>}
        {error&&<div role="alert"><p>{error}</p><Button variant="outline" onClick={()=>setRetry(value=>value+1)}>Try again</Button></div>}
        {result&&<>{translation==='eng_kjv_study'?<StudyScripture verses={result.verses} reading={location}/>:<article className="scripture-verses" aria-label={`${location.book} chapter ${location.chapter}`}>{result.verses.map((verse,index)=><p key={index}>{!verse.omitted&&verse.number!==null&&<sup className="verse-number">{verse.number}</sup>}{verse.omitted?<VerseNoteDrawer book={location.book} chapter={location.chapter} number={verse.number} translation={result.translation} source={result.numberingSource}/>:verse.text}</p>)}</article>}<footer className="bible-attribution"><span>{result.translation} · {result.attribution}</span>{result.licenses.map((license,i)=><a key={i} href={license.url} target="_blank" rel="noreferrer">{license.name}</a>)}<a href={result.attributionUrl} target="_blank" rel="noreferrer">{translation==='eng_kjv_study'?'Study dictionary source':'Bible text source'}</a></footer></>}
      </Card><nav className="bible-chapter-nav" aria-label="Chapter navigation"><Button variant="outline" aria-label="Previous chapter" disabled={!previous} onClick={()=>go(previous)}><ChevronLeft/> Prev</Button><Button variant="outline" aria-label="Next chapter" disabled={!next} onClick={()=>go(next)}>Next <ChevronRight/></Button></nav>
    </div></div>
  </section>
}

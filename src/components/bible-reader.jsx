import {useEffect,useRef,useState} from 'react'
import {BookOpen,ChevronLeft,ChevronRight} from 'lucide-react'
import {Card} from './ui/card'
import {Button} from './ui/button'
import {BookCombobox} from './book-combobox'
import {bibleBooks,translations,fetchChapter,normalizeReading,adjacentChapter} from '../lib/bible'

export function BibleReader({reading,onNavigate}) {
  const location=normalizeReading(reading)
  const book=bibleBooks.find(item=>item.name===location.book)
  const [translation,setTranslation]=useState(()=>{
    try{const stored=localStorage.getItem('king-bible:translation');return translations.some(item=>item.id===stored)?stored:'eng_kjv'}catch{return 'eng_kjv'}
  })
  const [result,setResult]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0)
  const chapterRef=useRef(null)
  useEffect(()=>{
    let active=true
    setLoading(true);setError('');setResult(null)
    fetchChapter(location,translation).then(data=>{if(active){setResult(data);setLoading(false)}}).catch(()=>{if(active){setLoading(false);setError('Unable to load this chapter. Check your connection and try again.')}})
    return()=>{active=false}
  },[location.book,location.chapter,translation,retry])
  function go(next){if(!next)return;onNavigate(next);requestAnimationFrame(()=>chapterRef.current?.scrollIntoView({block:'start',behavior:'auto'}))}
  const previous=adjacentChapter(location,-1),next=adjacentChapter(location,1)
  return <section className="bible-reader" aria-label="Bible reader">
    <div className="bible-heading"><BookOpen aria-hidden="true"/><div><h1>The Bible</h1><p className="muted">Choose a book and chapter. Read right here.</p></div></div>
    <div className="bible-top-controls"><label className="field" htmlFor="bible-translation">Translation<select id="bible-translation" value={translation} onChange={e=>{setTranslation(e.target.value);try{localStorage.setItem('king-bible:translation',e.target.value)}catch{}}}>{translations.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
    <BookCombobox value={location.book} onSelect={book=>go({book,chapter:1})}/></div>
    <div className="bible-layout"><div className="bible-reading-panel" ref={chapterRef}>
      <Card className="bible-chapter-picker"><div className="bible-selectors"><label className="field">Chapter<select value={location.chapter} onChange={e=>go({...location,chapter:Number(e.target.value)})}>{Array.from({length:book.chapters},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label></div><div className="chapter-number-grid" aria-label={`${book.name} chapters`}>{Array.from({length:book.chapters},(_,i)=><button key={i+1} aria-pressed={location.chapter===i+1} className={location.chapter===i+1?'selected-chapter':''} onClick={()=>go({...location,chapter:i+1})}>{i+1}</button>)}</div></Card>
      <Card className="scripture-card" aria-busy={loading}><div className="scripture-heading"><div><h2>{location.book} {location.chapter}</h2><p className="muted">{translations.find(item=>item.id===translation).label}</p></div></div>
        {loading&&<p role="status" className="muted">Loading chapter…</p>}
        {error&&<div role="alert"><p>{error}</p><Button variant="outline" onClick={()=>setRetry(value=>value+1)}>Try again</Button></div>}
        {result&&<><article className="scripture-verses" aria-label={`${location.book} chapter ${location.chapter}`}>{result.verses.map(verse=><p key={verse.number}><sup className="verse-number">{verse.number}</sup>{verse.text||<span className="muted">This verse is not included in this translation.</span>}</p>)}</article><footer className="bible-attribution"><span>{result.translation} · {result.attribution}</span>{result.licenses.map((license,i)=><a key={i} href={license.url} target="_blank" rel="noreferrer">{license.name}</a>)}<a href="https://fetch.bible/" target="_blank" rel="noreferrer">Text provided by fetch.bible</a></footer></>}
      </Card><nav className="bible-chapter-nav" aria-label="Chapter navigation"><Button variant="outline" disabled={!previous} onClick={()=>go(previous)}><ChevronLeft/> Previous chapter</Button><Button variant="outline" disabled={!next} onClick={()=>go(next)}>Next chapter <ChevronRight/></Button></nav>
    </div></div>
  </section>
}

import {useEffect,useRef,useState} from 'react'
import {Dialog} from 'radix-ui'
import {Button} from './ui/button'
import {fetchStrongs} from '../lib/strongs'

export function StudyScripture({verses,reading}){
  const [selected,setSelected]=useState(null),[entries,setEntries]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0)
  const trigger=useRef(null),dragStart=useRef(null)
  useEffect(()=>{setSelected(null)},[reading.book,reading.chapter])
  useEffect(()=>{
    if(!selected)return
    let active=true
    setEntries(null);setError(false)
    fetchStrongs(selected.strongs).then(data=>{if(active)setEntries(data)}).catch(()=>{if(active)setError(true)})
    return()=>{active=false}
  },[selected,retry])
  return <Dialog.Root open={!!selected} onOpenChange={open=>{if(!open)setSelected(null)}}>
    <article className="scripture-verses" aria-label={`${reading.book} chapter ${reading.chapter}`}>
      {verses.map(verse=><p key={verse.number}><sup className="verse-number">{verse.number}</sup>{verse.tokens.map((token,index)=>{
        const text=token.italic?<em>{token.text}</em>:token.text
        return token.strongs?<button key={index} className="scripture-study-word" aria-label={`Study ${token.text.trim()}, ${reading.book} ${reading.chapter}:${verse.number}`} onClick={event=>{trigger.current=event.currentTarget;setSelected({...token,number:verse.number})}}>{text}</button>:<span key={index}>{text}</span>
      })}</p>)}
    </article>
    <Dialog.Portal container={typeof document==='undefined'?undefined:document.querySelector('.typeset-app')}>
      <Dialog.Overlay className="verse-note-overlay"/>
      <Dialog.Content className="verse-note-drawer" onCloseAutoFocus={event=>{event.preventDefault();trigger.current?.focus({preventScroll:true})}}>
        <div className="verse-note-grip" aria-hidden="true" onPointerDown={event=>{dragStart.current=event.clientY;event.currentTarget.setPointerCapture(event.pointerId)}} onPointerUp={event=>{if(dragStart.current!==null&&event.clientY-dragStart.current>60)setSelected(null);dragStart.current=null}}><span/></div>
        <header><Dialog.Title>{selected?.text.trim()}</Dialog.Title><Dialog.Description>{reading.book} {reading.chapter}:{selected?.number} · KJV (Study)</Dialog.Description></header>
        <div className="verse-note-body strongs-definitions">
          {entries?entries.map(entry=><section key={entry.id} aria-label={entry.id}>
            <p className="muted">{entry.id[0]==='H'?'Hebrew / Aramaic':'Greek'} · {entry.id}</p>
            <h3><span lang={entry.id[0]==='H'?'he':'grc'} dir={entry.id[0]==='H'?'rtl':undefined}>{entry.lemma}</span></h3>
            <p className="muted">{entry.translit||entry.xlit}{entry.pron?` · ${entry.pron}`:''}</p>
            {(entry.strongs_def||entry.derivation)&&<p>{(entry.strongs_def||entry.derivation).trim()}</p>}
            {entry.kjv_def&&<p><strong>KJV usage: </strong>{entry.kjv_def}</p>}
          </section>):error?<div role="alert"><p>Unable to load this definition. Please try again.</p><Button variant="outline" onClick={()=>setRetry(value=>value+1)}>Try again</Button></div>:<p role="status" className="muted">Loading definition…</p>}
        </div>
        <footer><a className="muted" href="https://github.com/openscriptures/strongs" target="_blank" rel="noreferrer">Open Scriptures · CC-BY-SA</a><Dialog.Close asChild><Button variant="outline">Close</Button></Dialog.Close></footer>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

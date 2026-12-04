import {useEffect,useRef,useState} from 'react'
import {Dialog} from 'radix-ui'
import {Button} from './ui/button'
import {fetchChapter} from '../lib/bible'
import {createVerseNote} from '../lib/verse-notes'

export function VerseNoteDrawer({book,chapter,number,translation,source}){
  const [open,setOpen]=useState(false),[note,setNote]=useState(null),[error,setError]=useState(false)
  const dragStart=useRef(null)
  const reference=`${book} ${chapter}:${number}`
  useEffect(()=>{
    if(!open)return
    let active=true
    setNote(null);setError(false)
    fetchChapter({book,chapter},'eng_kjv').then(result=>{if(active)setNote(createVerseNote({book,chapter,number},result.verses))}).catch(()=>{if(active)setError(true)})
    return()=>{active=false}
  },[open,book,chapter,number])
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild><button className="verse-note-trigger" aria-label={`About ${reference} in ${translation}`}><span className="verse-note-solid-icon" aria-hidden="true">i</span></button></Dialog.Trigger>
    <Dialog.Portal container={typeof document==='undefined'?undefined:document.querySelector('.typeset-app')}>
      <Dialog.Overlay className="verse-note-overlay"/>
      <Dialog.Content className="verse-note-drawer">
        <div className="verse-note-grip" aria-hidden="true" onPointerDown={event=>{dragStart.current=event.clientY;event.currentTarget.setPointerCapture(event.pointerId)}} onPointerUp={event=>{if(dragStart.current!==null&&event.clientY-dragStart.current>60)setOpen(false);dragStart.current=null}}><span/></div>
        <header><Dialog.Title>{reference}</Dialog.Title><Dialog.Description>{translation}</Dialog.Description></header>
        <div className="verse-note-body">
          {note?<><p>{note.summary}</p><blockquote><small className="verse-note-wording-label">KJV wording</small>{note.passages.map(passage=><p key={passage.number}><sup className="verse-number">{passage.number}</sup><em>{passage.text}</em></p>)}</blockquote></>:<p role="status" className="muted">{error?'Unable to load the wording.':'Loading wording…'}</p>}
        </div>
        <footer><a className="muted" href={source} target="_blank" rel="noreferrer">Source</a><Dialog.Close asChild><Button variant="outline">Close</Button></Dialog.Close></footer>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

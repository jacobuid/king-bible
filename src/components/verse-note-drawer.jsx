import {useEffect,useRef,useState} from 'react'
import {Dialog} from 'radix-ui'
import {Info} from 'lucide-react'
import {Button} from './ui/button'
import {fetchChapter} from '../lib/bible'

export function VerseNoteDrawer({book,chapter,number,translation,source}){
  const [open,setOpen]=useState(false),[text,setText]=useState(''),[error,setError]=useState(false)
  const dragStart=useRef(null)
  const reference=`${book} ${chapter}:${number}`
  useEffect(()=>{
    if(!open)return
    let active=true
    setText('');setError(false)
    fetchChapter({book,chapter},'eng_kjv').then(result=>{if(active)setText(result.verses.find(verse=>Number(verse.number)===Number(number))?.text||'')}).catch(()=>{if(active)setError(true)})
    return()=>{active=false}
  },[open,book,chapter,number])
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger asChild><button className="verse-note-trigger" aria-label={`About ${reference} in ${translation}`}><Info aria-hidden="true"/></button></Dialog.Trigger>
    <Dialog.Portal container={typeof document==='undefined'?undefined:document.querySelector('.typeset-app')}>
      <Dialog.Overlay className="verse-note-overlay"/>
      <Dialog.Content className="verse-note-drawer">
        <div className="verse-note-grip" aria-hidden="true" onPointerDown={event=>{dragStart.current=event.clientY;event.currentTarget.setPointerCapture(event.pointerId)}} onPointerUp={event=>{if(dragStart.current!==null&&event.clientY-dragStart.current>60)setOpen(false);dragStart.current=null}}><span/></div>
        <header><Dialog.Title>{reference}</Dialog.Title><Dialog.Description>{translation} · Translation note</Dialog.Description></header>
        <div className="verse-note-body">
          <p>This verse is not included in the main text of this edition. Modern translations may place this passage in a footnote because of differences among the manuscripts used by translators.</p>
          <h3>King James Version comparison</h3>
          {text?<blockquote>{text}</blockquote>:<p role="status" className="muted">{error?'Unable to load the comparison text.':'Loading KJV comparison…'}</p>}
          <p className="muted">The comparison above is from the KJV. It is not part of the selected translation’s main text.</p>
          <a href={source} target="_blank" rel="noreferrer">Read the published chapter and its footnotes</a>
        </div>
        <footer><Dialog.Close asChild><Button variant="outline">Close</Button></Dialog.Close></footer>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

import {useId,useState} from 'react'
import {ArrowLeft,ChevronDown} from 'lucide-react'
import {Button} from './ui/button'
import {bibleBooks} from '../lib/bible'

export function PassagePanel({reading,onSelect}){
  const id=useId()
  const [open,setOpen]=useState(false),[book,setBook]=useState(null)
  function changeOpen(value){setOpen(value);setBook(null)}
  return <section className={`passage-panel ${open?'is-open':''}`} aria-label="Book and chapter">
      <Button variant="outline" className="passage-panel-trigger" aria-expanded={open} aria-controls={id} onClick={()=>changeOpen(!open)}>{reading.book} {reading.chapter}<ChevronDown aria-hidden="true"/></Button>
      {open&&<div id={id} className="passage-panel-content">
        <div className="passage-panel-heading">{book?<><Button variant="ghost" size="icon" aria-label="Back to books" onClick={()=>setBook(null)}><ArrowLeft/></Button><strong>{book.name}</strong></>:<strong>Books</strong>}</div>
        {book?<div key={book.id} className="chapter-number-grid" role="group" aria-label={`${book.name} chapters`}>{Array.from({length:book.chapters},(_,i)=><button type="button" key={i+1} aria-label={`${book.name} ${i+1}`} aria-pressed={reading.book===book.name&&reading.chapter===i+1} className={reading.book===book.name&&reading.chapter===i+1?'selected-chapter':''} onClick={()=>{onSelect({book:book.name,chapter:i+1});changeOpen(false)}}>{i+1}</button>)}</div>:<div className="passage-book-grid" role="group" aria-label="Books of the Bible">{bibleBooks.map(item=><Button key={item.id} variant="secondary" onClick={()=>setBook(item)}>{item.name}</Button>)}</div>}
      </div>}
  </section>
}

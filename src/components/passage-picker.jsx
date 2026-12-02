import {useState} from 'react'
import {Popover} from 'radix-ui'
import {ArrowLeft,ChevronDown} from 'lucide-react'
import {Button} from './ui/button'
import {bibleBooks} from '../lib/bible'

export function PassagePicker({reading,onSelect}){
  const [open,setOpen]=useState(false),[book,setBook]=useState(null)
  function changeOpen(value){setOpen(value);setBook(null)}
  return <div className="field passage-picker"><span>Passage</span>
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Trigger asChild><Button variant="outline" className="passage-picker-trigger">{reading.book} {reading.chapter}<ChevronDown aria-hidden="true"/></Button></Popover.Trigger>
      <Popover.Content className="passage-picker-panel" align="end" sideOffset={8} collisionPadding={12}>
        <div className="passage-picker-heading">{book?<><Button variant="ghost" size="icon" aria-label="Back to books" onClick={()=>setBook(null)}><ArrowLeft/></Button><strong>{book.name}</strong></>:<strong>Books</strong>}</div>
        {book?<div key={book.id} className="chapter-number-grid" role="group" aria-label={`${book.name} chapters`}>{Array.from({length:book.chapters},(_,i)=><button type="button" key={i+1} aria-label={`${book.name} ${i+1}`} aria-pressed={reading.book===book.name&&reading.chapter===i+1} className={reading.book===book.name&&reading.chapter===i+1?'selected-chapter':''} onClick={()=>{onSelect({book:book.name,chapter:i+1});changeOpen(false)}}>{i+1}</button>)}</div>:<div className="passage-book-grid" role="group" aria-label="Books of the Bible">{bibleBooks.map(item=><Button key={item.id} variant="secondary" onClick={()=>setBook(item)}>{item.name}</Button>)}</div>}
      </Popover.Content>
    </Popover.Root>
  </div>
}

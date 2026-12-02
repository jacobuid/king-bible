import {useEffect,useId,useRef,useState} from 'react'
import {Popover} from 'radix-ui'
import {Check,ChevronsUpDown,Search} from 'lucide-react'
import {Button} from './ui/button'
import {bibleBooks} from '../lib/bible'

export function BookCombobox({value,onSelect}) {
  const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[active,setActive]=useState(0)
  const id=useId(),inputRef=useRef(null),listRef=useRef(null)
  const matches=bibleBooks.filter(book=>book.name.toLowerCase().includes(query.trim().toLowerCase()))
  function changeOpen(next){setOpen(next);setQuery('');setActive(Math.max(0,bibleBooks.findIndex(book=>book.name===value)))}
  function choose(book){onSelect(book.name);changeOpen(false)}
  useEffect(()=>{if(open)listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({block:'nearest'})},[open,active])
  function keyDown(event){
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      event.preventDefault()
      setActive(current=>event.key==='Home'?0:event.key==='End'?Math.max(0,matches.length-1):Math.max(0,Math.min(matches.length-1,current+(event.key==='ArrowDown'?1:-1))))
    }else if(event.key==='Enter'){
      event.preventDefault()
      if(matches[active])choose(matches[active])
    }
  }
  return <div className="field book-combobox"><label htmlFor={`${id}-trigger`}>Book</label>
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Trigger asChild><Button id={`${id}-trigger`} className="book-combobox-trigger" variant="outline"><span>{value}</span><ChevronsUpDown aria-hidden="true"/></Button></Popover.Trigger>
      <Popover.Content className="book-dropdown" align="start" sideOffset={6} collisionPadding={12} onOpenAutoFocus={event=>{event.preventDefault();inputRef.current?.focus()}}>
        <div className="book-dropdown-search"><Search size={18} aria-hidden="true"/><input ref={inputRef} role="combobox" aria-label="Search Bible books" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-list`} aria-activedescendant={matches[active]?`${id}-${matches[active].id}`:undefined} value={query} onChange={event=>{setQuery(event.target.value);setActive(0)}} onKeyDown={keyDown} placeholder="Search books…" autoComplete="off"/></div>
        <div ref={listRef} id={`${id}-list`} className="book-dropdown-options" role="listbox" aria-label="Books of the Bible">
          {['Old Testament','New Testament'].map(testament=>{
            const group=matches.filter(book=>book.testament===testament)
            return group.length>0&&<div role="group" aria-label={testament} key={testament}><div className="book-dropdown-group" aria-hidden="true">{testament}</div>{group.map(book=>{
              const index=matches.indexOf(book)
              return <button type="button" role="option" id={`${id}-${book.id}`} data-index={index} aria-selected={book.name===value} tabIndex={-1} className={index===active?'highlighted':''} key={book.id} onMouseDown={event=>event.preventDefault()} onMouseEnter={()=>setActive(index)} onClick={()=>choose(book)}><span>{book.name}</span>{book.name===value&&<Check size={16} aria-hidden="true"/>}</button>
            })}</div>
          })}
        </div>
        {matches.length===0&&<p className="book-dropdown-empty" role="status">No books found.</p>}
      </Popover.Content>
    </Popover.Root>
  </div>
}

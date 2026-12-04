import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft} from 'lucide-react'
import {Button} from './ui/button'
import {Card} from './ui/card'
import {bibleBooks} from '../lib/bible'
import {focusPassageSelection} from '../lib/passage-focus'

export function PassagePanel({reading,onSelect}){
  const id=useId(),triggerRef=useRef(null),innerRef=useRef(null),switchTimer=useRef(null)
  const [open,setOpen]=useState(false),[book,setBook]=useState(null)
  const [height,setHeight]=useState(0),[switching,setSwitching]=useState(false)
  const [positioned,setPositioned]=useState(false)
  useLayoutEffect(()=>{
    const inner=innerRef.current
    const measure=()=>setHeight(inner.getBoundingClientRect().height)
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(inner)
    return()=>observer.disconnect()
  },[])
  useEffect(()=>()=>clearTimeout(switchTimer.current),[])
  useLayoutEffect(()=>{
    setPositioned(false)
    if(!open||switching)return
    const grid=innerRef.current?.querySelector('[role="group"]')
    focusPassageSelection(grid,{focus:false})
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Keep the grid hidden until its final dimensions and scroll position settle.
    const settled=setTimeout(()=>{focusPassageSelection(grid);setPositioned(true)},reduced?0:350)
    return()=>clearTimeout(settled)
  },[open,book,reading.book,reading.chapter,switching])
  function changeOpen(value){clearTimeout(switchTimer.current);setSwitching(false);if(value)setBook(null);setOpen(value)}
  function changeBook(value){
    clearTimeout(switchTimer.current)
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setBook(value);return}
    setSwitching(true)
    switchTimer.current=setTimeout(()=>{setBook(value);setSwitching(false)},150)
  }
  return <Card className={`passage-panel ${open?'is-open':''}`} aria-label="Book and chapter">
      <Button ref={triggerRef} variant="ghost" className="passage-panel-trigger" aria-expanded={open} aria-controls={id} onClick={()=>changeOpen(!open)}>{reading.book} {reading.chapter}</Button>
      <div id={id} className="passage-panel-content" style={{height:open?height:0}} aria-hidden={!open} inert={!open}><div ref={innerRef} className={`passage-panel-inner ${switching||!positioned?'is-switching':''}`}>
        <div className="passage-panel-heading">{book?<><Button variant="ghost" size="icon" aria-label="Back to books" onClick={()=>changeBook(null)}><ArrowLeft/></Button><strong>{book.name}</strong></>:<strong>Books</strong>}</div>
        {book?<div key={book.id} className="chapter-number-grid" role="group" aria-label={`${book.name} chapters`}>{Array.from({length:book.chapters},(_,i)=><button type="button" key={i+1} aria-label={`${book.name} ${i+1}`} aria-pressed={reading.book===book.name&&reading.chapter===i+1} className={reading.book===book.name&&reading.chapter===i+1?'selected-chapter':''} onClick={()=>{onSelect({book:book.name,chapter:i+1});changeOpen(false);triggerRef.current?.focus()}}>{i+1}</button>)}</div>:<div className="passage-book-grid" role="group" aria-label="Books of the Bible">{bibleBooks.map(item=><Button key={item.id} variant="secondary" title={item.name} aria-label={item.name} aria-pressed={reading.book===item.name} onClick={()=>changeBook(item)}><span>{item.name}</span></Button>)}</div>}
      </div></div>
  </Card>
}

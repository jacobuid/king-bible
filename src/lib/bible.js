import {books} from './plan.js'

const ids='gen exo lev num deu jos jdg rut 1sa 2sa 1ki 2ki 1ch 2ch ezr neh est job psa pro ecc sng isa jer lam ezk dan hos jol amo oba jon mic nam hab zep hag zec mal mat mrk luk jhn act rom 1co 2co gal eph php col 1th 2th 1ti 2ti tit phm heb jas 1pe 2pe 1jn 2jn 3jn jud rev'.split(' ')
export const bibleBooks=books.map(([name,chapters],index)=>({id:ids[index],name,chapters,testament:index<39?'Old Testament':'New Testament'}))
export const translations=[
  {id:'eng_kjv',label:'King James Version (KJV)'},
]
const loadedByRequest=new WeakMap()
export const bibleSource='https://github.com/thiagobodruk/bible'
const base=import.meta.env?.BASE_URL||'/'
export function normalizeReading(reading){
  const book=bibleBooks.find(book=>book.name===reading?.book)||bibleBooks[0]
  const chapter=Number(reading?.chapter)
  return {book:book.name,chapter:Number.isInteger(chapter)?Math.max(1,Math.min(book.chapters,chapter)):1}
}
export function adjacentChapter(reading,direction){
  const current=normalizeReading(reading),index=bibleBooks.findIndex(book=>book.name===current.book)
  const book=bibleBooks[index],chapter=current.chapter+direction
  if(chapter>=1&&chapter<=book.chapters)return {book:book.name,chapter}
  const neighbor=bibleBooks[index+(direction>0?1:-1)]
  return neighbor?{book:neighbor.name,chapter:direction>0?1:neighbor.chapters}:null
}
export async function fetchChapter(reading,translation='eng_kjv',{request=globalThis.fetch}={}){
  if(!translations.some(item=>item.id===translation))throw Error('Translation is unavailable.')
  const location=normalizeReading(reading)
  const book=bibleBooks.find(book=>book.name===location.book)
  if(!loadedByRequest.has(request))loadedByRequest.set(request,new Map())
  const loadedBooks=loadedByRequest.get(request)
  if(!loadedBooks.has(book.id))loadedBooks.set(book.id,(async()=>{
    const response=await request(`${base}bible/kjv/${book.id}.json`,{signal:AbortSignal.timeout(10000)})
    if(!response.ok)throw Error('Unable to load this book.')
    const data=await response.json()
    if(data.book!==book.name||!Array.isArray(data.chapters)||data.chapters.length!==book.chapters||data.chapters.some(chapter=>!Array.isArray(chapter)||!chapter.length||chapter.some(text=>typeof text!=='string'||!text.trim())))throw Error('Invalid Bible data.')
    return data
  })().catch(error=>{loadedBooks.delete(book.id);throw error}))
  const data=await loadedBooks.get(book.id)
  const verses=data.chapters[location.chapter-1].map((text,index)=>({number:index+1,text:text.trim()}))
  return {verses,translation:'King James Version (KJV)',attribution:'KJV text from thiagobodruk/bible.',licenses:[],attributionUrl:bibleSource}
}

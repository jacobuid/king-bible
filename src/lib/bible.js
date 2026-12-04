import {books} from './plan.js'

const ids='gen exo lev num deu jos jdg rut 1sa 2sa 1ki 2ki 1ch 2ch ezr neh est job psa pro ecc sng isa jer lam ezk dan hos jol amo oba jon mic nam hab zep hag zec mal mat mrk luk jhn act rom 1co 2co gal eph php col 1th 2th 1ti 2ti tit phm heb jas 1pe 2pe 1jn 2jn 3jn jud rev'.split(' ')
export const bibleBooks=books.map(([name,chapters],index)=>({id:ids[index],name,chapters,testament:index<39?'Old Testament':'New Testament'}))
export const translations=[
  {id:'eng_kjv',code:'kjv',label:'King James Version (KJV)',attribution:'Public-domain KJV text.',numbered:true},
  {id:'eng_kjv_study',code:'kjv-study',label:'KJV (Study)',attribution:'KJV text and word tags: CrossWire Bible Society / Bible Foundation. Dictionaries: Open Scriptures, CC-BY-SA.',numbered:true,study:true},
  {id:'eng_nkjv',code:'nkjv',label:'New King James Version (NKJV)',attribution:'New King James Version. Copyright Thomas Nelson.',numbered:true},
  {id:'eng_esv',code:'esv',label:'English Standard Version (ESV)',attribution:'English Standard Version. Copyright Crossway.',numbered:true},
  {id:'eng_nlt',code:'nlt',label:'New Living Translation (NLT)',attribution:'New Living Translation. Copyright Tyndale House Foundation.',numbered:true},
  {id:'eng_niv',code:'niv',label:'New International Version (NIV)',attribution:'New International Version. Copyright Biblica.',numbered:true},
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
  const selected=translations.find(item=>item.id===translation)
  if(!selected)throw Error('Translation is unavailable.')
  const location=normalizeReading(reading)
  const book=bibleBooks.find(book=>book.name===location.book)
  if(!loadedByRequest.has(request))loadedByRequest.set(request,new Map())
  const loadedBooks=loadedByRequest.get(request)
  const key=`${translation}:${book.id}`
  if(!loadedBooks.has(key))loadedBooks.set(key,(async()=>{
    const response=await request(`${base}bible/${selected.code}/${book.id}.json?edition=numbering-1`,{signal:AbortSignal.timeout(10000)})
    if(!response.ok)throw Error('Unable to load this book.')
    const data=await response.json()
    if(data.book!==book.name||!Array.isArray(data.chapters)||data.chapters.length!==book.chapters||data.chapters.some(chapter=>!Array.isArray(chapter)||!chapter.length||chapter.some(text=>typeof text!=='string'||!text.trim())))throw Error('Invalid Bible data.')
    return data
  })().catch(error=>{loadedBooks.delete(key);throw error}))
  const data=await loadedBooks.get(key)
  const labels=data.verseLabels?.[location.chapter]
  if(labels&&labels.length!==data.chapters[location.chapter-1].length)throw Error('Invalid verse numbering.')
  const verses=data.chapters[location.chapter-1].map((text,index)=>{
    const verse={number:labels?labels[index].replace('-', '\u2013'):index+1,text:text.trim()}
    if(selected.study){
      const tokens=data.study?.[location.chapter-1]?.[index]
      if(!Array.isArray(tokens)||tokens.some(token=>typeof token.text!=='string'||token.strongs?.some(id=>! /^[HG][1-9]\d*$/.test(id)))||tokens.map(token=>token.text).join('').trim()!==verse.text)throw Error('Invalid study word mapping.')
      verse.tokens=tokens
    }
    return verse
  })
  for(const number of data.omittedVerses?.[location.chapter]||[])verses.push({number,text:'',omitted:true})
  verses.sort((a,b)=>parseInt(a.number)-parseInt(b.number))
  return {verses,translation:selected.label,attribution:selected.attribution,licenses:[],attributionUrl:selected.study?'https://github.com/openscriptures/strongs':bibleSource,numberingSource:data.numberingSources?.[location.chapter]}
}

import {FetchClient} from '@gracious.tech/fetch-client'
import {books} from './plan.js'

const ids='gen exo lev num deu jos jdg rut 1sa 2sa 1ki 2ki 1ch 2ch ezr neh est job psa pro ecc sng isa jer lam ezk dan hos jol amo oba jon mic nam hab zep hag zec mal mat mrk luk jhn act rom 1co 2co gal eph php col 1th 2th 1ti 2ti tit phm heb jas 1pe 2pe 1jn 2jn 3jn jud rev'.split(' ')
export const bibleBooks=books.map(([name,chapters],index)=>({id:ids[index],name,chapters,testament:index<39?'Old Testament':'New Testament'}))
export const translations=[
  {id:'eng_kjv',label:'King James Version (KJV)'},
  {id:'eng_bsb',label:'Berean Standard Bible (BSB)'},
  {id:'eng_webu',label:'World English Bible (WEB)'},
]
const client=new FetchClient({remember_fetches:true})
let catalog
const loadedBooks=new Map()
function getCatalog(){
  if(!catalog)catalog=client.fetch_collection().catch(error=>{catalog=undefined;throw error})
  return catalog
}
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
export async function fetchChapter(reading,translation='eng_kjv'){
  if(!translations.some(item=>item.id===translation))throw Error('Translation is unavailable.')
  const location=normalizeReading(reading)
  const bookInfo=bibleBooks.find(book=>book.name===location.book)
  const collection=await getCatalog()
  const resource=collection.bibles.get_resource(translation)
  if(!resource||!collection.bibles.has_book(translation,bookInfo.id))throw Error('This book is unavailable in the selected translation.')
  const key=`${translation}:${bookInfo.id}`
  if(!loadedBooks.has(key))loadedBooks.set(key,collection.bibles.fetch_book(translation,bookInfo.id,'txt').catch(error=>{loadedBooks.delete(key);throw error}))
  const book=await loadedBooks.get(key)
  const verses=book.get_list(location.chapter,1,location.chapter)
    .filter(verse=>verse.chapter===location.chapter)
    .map(verse=>({number:verse.verse,text:book.get_verse(location.chapter,verse.verse,{attribute:false,notes:false,headings:false,verse_nums:false}).trim()}))
  if(!verses.length)throw Error('This chapter is unavailable. Please try another chapter.')
  return {verses,translation:resource.name,attribution:resource.attribution,licenses:resource.licenses,attributionUrl:resource.attribution_url}
}

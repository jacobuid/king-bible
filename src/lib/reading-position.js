import {bibleBooks} from './bible.js'

const key=userId=>`king-bible:last-reading:${userId}`
export function loadReadingPosition(userId,storage){
  try{
    const reading=JSON.parse((storage??globalThis.localStorage)?.getItem(key(userId))||'null')
    const book=bibleBooks.find(book=>book.name===reading?.book)
    if(book&&Number.isInteger(reading.chapter)&&reading.chapter>=1&&reading.chapter<=book.chapters)return {book:book.name,chapter:reading.chapter}
  }catch{}
  return {book:'Genesis',chapter:1}
}
export function saveReadingPosition(userId,reading,storage){
  try{(storage??globalThis.localStorage)?.setItem(key(userId),JSON.stringify({book:reading.book,chapter:reading.chapter}))}catch{}
}

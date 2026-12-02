import {matchRoutes} from 'react-router-dom'
import {bibleBooks,normalizeReading} from './bible.js'

export const pagePaths={Plan:'/plan',Bible:'/bible',Progress:'/progress',Settings:'/settings'}
export const appRoutes=[
 {path:'/plan',handle:{tab:'Plan'}},
 {path:'/bible',handle:{tab:'Bible'}},
 {path:'/bible/:book/:chapter',handle:{tab:'Bible'}},
 {path:'/progress',handle:{tab:'Progress'}},
 {path:'/settings',handle:{tab:'Settings'}},
]
export const bookSlug=book=>book.toLowerCase().replaceAll(' ','-')
export function chapterPath(reading){const normalized=normalizeReading(reading);return `/bible/${bookSlug(normalized.book)}/${normalized.chapter}`}
export function resolveRoute(pathname){
 const match=matchRoutes(appRoutes,pathname)?.at(-1)
 if(!match)return null
 const tab=match.route.handle.tab
 if(tab!=='Bible')return {tab}
 if(!match.params.book)return {tab,reading:{book:'Genesis',chapter:1}}
 const book=bibleBooks.find(book=>bookSlug(book.name)===match.params.book.toLowerCase()||book.id===match.params.book.toLowerCase())
 const chapter=Number(match.params.chapter)
 if(!book||!/^\d+$/.test(match.params.chapter)||!Number.isInteger(chapter)||chapter<1||chapter>book.chapters)return null
 return {tab,reading:{book:book.name,chapter}}
}

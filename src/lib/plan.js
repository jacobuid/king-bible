import {validAwards,recordCompletion} from './awards.js'
import {chronologicalRanges} from './chronology.js'
export const books = [
['Genesis',50],['Exodus',40],['Leviticus',27],['Numbers',36],['Deuteronomy',34],['Joshua',24],['Judges',21],['Ruth',4],['1 Samuel',31],['2 Samuel',24],['1 Kings',22],['2 Kings',25],['1 Chronicles',29],['2 Chronicles',36],['Ezra',10],['Nehemiah',13],['Esther',10],['Job',42],['Psalms',150],['Proverbs',31],['Ecclesiastes',12],['Song of Solomon',8],['Isaiah',66],['Jeremiah',52],['Lamentations',5],['Ezekiel',48],['Daniel',12],['Hosea',14],['Joel',3],['Amos',9],['Obadiah',1],['Jonah',4],['Micah',7],['Nahum',3],['Habakkuk',3],['Zephaniah',3],['Haggai',2],['Zechariah',14],['Malachi',4],['Matthew',28],['Mark',16],['Luke',24],['John',21],['Acts',28],['Romans',16],['1 Corinthians',16],['2 Corinthians',13],['Galatians',6],['Ephesians',6],['Philippians',4],['Colossians',4],['1 Thessalonians',5],['2 Thessalonians',3],['1 Timothy',6],['2 Timothy',4],['Titus',3],['Philemon',1],['Hebrews',13],['James',5],['1 Peter',5],['2 Peter',3],['1 John',5],['2 John',1],['3 John',1],['Jude',1],['Revelation',22]]
const chapters=books.flatMap(([book,count],index)=>Array.from({length:count},(_,i)=>({book,chapter:i+1,testament:index<39?'old':'new'}))).map((chapter,index)=>({...chapter,id:index+1}))
export const planLengths=[1,2,3]
export const planTypes=['canonical','chronological']
export const planTypeName=type=>type==='chronological'?'Chronological':'Canonical'
const chronologicalChapters=chronologicalRanges.flatMap(([book,start=1,end])=>chapters.filter(chapter=>chapter.book===book&&chapter.chapter>=start&&(end===undefined||chapter.chapter<=end)))
const plans=new Map()
export function getPlan(years=1,planType='canonical'){
 if(!planLengths.includes(years))years=1
 if(!planTypes.includes(planType))planType='canonical'
 const key=`${years}:${planType}`
 if(plans.has(key))return plans.get(key)
 const orderedChapters=planType==='chronological'?chronologicalChapters:chapters
 const days=365*years
 const result=Array.from({length:days},(_,i)=>{
 const readings=orderedChapters.slice(Math.floor(i*chapters.length/days),Math.floor((i+1)*chapters.length/days))
 const groups=[]
 for(const r of readings){const last=groups.at(-1);if(last?.book===r.book&&last.end+1===r.chapter)last.end=r.chapter;else groups.push({book:r.book,start:r.chapter,end:r.chapter})}
 return {day:i+1,readings,label:groups.map(g=>`${g.book} ${g.start}${g.end!==g.start?`–${g.end}`:''}`).join(' · ')}
})
 plans.set(key,result)
 return result
}
export const plan=getPlan()
export const planName=(years=1)=>`${['','one','two','three'][years]}-year`
function validIds(ids,max){return Array.isArray(ids)&&ids.length<=max&&ids.every(n=>Number.isInteger(n)&&n>=1&&n<=max)&&new Set(ids).size===ids.length}
export function validProgress(value){return value&&validAwards(value.awards)&&(value.planType===undefined||planTypes.includes(value.planType))&&(value.planYears===undefined||planLengths.includes(value.planYears))&&validIds(value.completed,365*(value.planYears||1))&&(value.chapters===undefined||validIds(value.chapters,1189))&&typeof value.startDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.startDate)&&!Number.isNaN(Date.parse(value.startDate))}
export function completedChapters(data){const days=new Set(data.completed);return new Set([...getPlan(data.planYears,data.planType).filter(d=>days.has(d.day)).flatMap(d=>d.readings.map(c=>c.id)),...(data.chapters||[])])}
export function toggleChapter(data,id){const read=completedChapters(data);if(read.has(id))read.delete(id);else read.add(id);const next={...data,chapters:[...read].sort((a,b)=>a-b),completed:getPlan(data.planYears,data.planType).filter(d=>d.readings.every(c=>read.has(c.id))).map(d=>d.day)};return data.completed.length<365*(data.planYears||1)?recordCompletion(next,today()):next}
export function statistics(completed,chapterIds=[],planYears=1,planType='canonical'){const readIds=completedChapters({completed,chapters:chapterIds,planYears,planType});const read=chapters.filter(c=>readIds.has(c.id));return {total:Math.round(completed.length/(365*planYears)*100),old:Math.round(read.filter(c=>c.testament==='old').length/929*100),new:Math.round(read.filter(c=>c.testament==='new').length/260*100)}}
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export function emptyProgress(){return {completed:[],startDate:today()}}

export function changePlanYears(data,planYears){
 if(!planLengths.includes(planYears))return data
 const read=completedChapters(data)
 return {...data,planYears,chapters:[...read].sort((a,b)=>a-b),completed:getPlan(planYears,data.planType).filter(d=>d.readings.every(c=>read.has(c.id))).map(d=>d.day)}
}

export function changePlanType(data,planType){
 if(!planTypes.includes(planType))return data
 const read=completedChapters(data)
 return {...data,planType,chapters:[...read].sort((a,b)=>a-b),completed:getPlan(data.planYears,planType).filter(day=>day.readings.every(chapter=>read.has(chapter.id))).map(day=>day.day)}
}

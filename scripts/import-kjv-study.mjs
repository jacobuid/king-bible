// Rebuild with: node scripts/import-kjv-study.mjs [local source directory]
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {SaxesParser} from 'saxes'
import {bibleBooks} from '../src/lib/bible.js'

const dictionaryRevision='0acd2f251c2d35ff8db2dece4e0593979d3ac223'
const taggingRevision='59b18c5af5845728c275d5b7178ad0d024172b1f'
const sources={
 'strongs-greek.js':`https://raw.githubusercontent.com/openscriptures/strongs/${dictionaryRevision}/greek/strongs-greek-dictionary.js`,
 'strongs-hebrew.js':`https://raw.githubusercontent.com/openscriptures/strongs/${dictionaryRevision}/hebrew/strongs-hebrew-dictionary.js`,
 'study-kjv-osis.json':`https://raw.githubusercontent.com/scrollmapper/bible_databases/${taggingRevision}/sources/en/KJV/KJV-osis.json`,
}
const inputs={}
for(const [name,url] of Object.entries(sources)){
 if(process.argv[2])inputs[name]=await readFile(`${process.argv[2]}/${name}`,'utf8')
 else{const response=await fetch(url);if(!response.ok)throw Error(`Download failed: ${name}`);inputs[name]=await response.text()}
}
const dictionary={}
for(const name of ['strongs-greek.js','strongs-hebrew.js']){
 const text=inputs[name],start=text.indexOf('{',text.indexOf('var strongs'))
 Object.assign(dictionary,JSON.parse(text.slice(start,text.lastIndexOf('}')+1)))
}
const shards={}
for(const [id,entry] of Object.entries(dictionary)){
 const shard=`${id[0]}${Math.floor(Number(id.slice(1))/100)}`
 ;(shards[shard]??={})[id]=entry
}
await mkdir('public/bible/strongs',{recursive:true})
for(const [shard,entries] of Object.entries(shards))await writeFile(`public/bible/strongs/${shard}.json`,JSON.stringify(entries))

const missing=new Set()
function parseVerse(xml){
 const parser=new SaxesParser(),stack=[],tokens=[]
 parser.on('opentag',tag=>{
  const parent=stack.at(-1)||{}
  const strongs=tag.name==='w'?[...String(tag.attributes.lemma||'').matchAll(/strong:([HG])0*(\d+)/g)].map(match=>`${match[1]}${Number(match[2])}`):parent.strongs||[]
  stack.push({skip:parent.skip||['note','title'].includes(tag.name),strongs,italic:parent.italic||tag.name==='transChange'&&tag.attributes.type==='added'})
 })
 parser.on('text',text=>{
  const state=stack.at(-1)
  if(state?.skip||!text)return
  const strongs=[...new Set(state.strongs||[])].filter(id=>{if(dictionary[id])return true;missing.add(id);return false})
  const token={text,...(strongs.length?{strongs}:{}),...(state.italic?{italic:true}:{})}
  const previous=tokens.at(-1)
  if(previous&&JSON.stringify(previous.strongs)===JSON.stringify(token.strongs)&&previous.italic===token.italic)previous.text+=text
  else tokens.push(token)
 })
 parser.on('closetag',()=>stack.pop())
 parser.write(`<root>${xml}</root>`).close()
 if(!tokens.length)throw Error('Empty study verse')
 return tokens
}
const data=JSON.parse(inputs['study-kjv-osis.json'])
if(data.books.length!==66)throw Error('Expected 66 books')
await mkdir('public/bible/kjv-study',{recursive:true})
let verseCount=0,taggedCount=0
for(const [index,book] of bibleBooks.entries()){
 const source=data.books[index]
 const sourceName=source.name.replace(/^III /,'3 ').replace(/^II /,'2 ').replace(/^I /,'1 ').replace(/^Revelation of John$/,'Revelation')
 if(sourceName!==book.name||source.chapters.length!==book.chapters)throw Error(`Book/chapter mismatch: ${book.name}`)
 const plain=JSON.parse(await readFile(`public/bible/kjv/${book.id}.json`,'utf8'))
 const study=source.chapters.map((chapter,ci)=>{
  if(chapter.chapter!==ci+1||chapter.verses.length!==plain.chapters[ci].length)throw Error(`Verse count: ${book.name} ${ci+1}`)
  return chapter.verses.map((verse,vi)=>{
   if(verse.verse!==vi+1||verse.chapter!==ci+1)throw Error(`Verse numbering: ${verse.name}`)
   const tokens=parseVerse(verse.text);verseCount++;taggedCount+=tokens.filter(token=>token.strongs).length
   return tokens
  })
 })
 const chapters=study.map(chapter=>chapter.map(verse=>verse.map(token=>token.text).join('').trim()))
 await writeFile(`public/bible/kjv-study/${book.id}.json`,JSON.stringify({book:book.name,chapters,study}))
}
if(verseCount!==31102)throw Error('Expected 31,102 verses')
const manifest={dictionaryRepository:'https://github.com/openscriptures/strongs',dictionaryRevision,taggingRepository:'https://github.com/scrollmapper/bible_databases',taggingRevision,verseCount,taggedCount,unavailableDictionaryIds:[...missing].sort(),sources:Object.entries(sources).map(([name,url])=>({url,sha256:createHash('sha256').update(inputs[name]).digest('hex')}))}
await writeFile('public/bible/kjv-study/source.json',JSON.stringify(manifest,null,2)+'\n')
// Preserve the upstream notices alongside the transformed, share-alike dictionary data.
await writeFile('public/bible/strongs/NOTICE.txt',['Open Scriptures Strong\'s Hebrew and Greek dictionaries.','Dictionary JSON copyright 2009/2010 Open Scriptures, CC-BY-SA.','https://github.com/openscriptures/strongs',...['strongs-greek.js','strongs-hebrew.js'].map(name=>inputs[name].slice(0,inputs[name].indexOf('var strongs'))),'Transformed into JSON shards; dictionary wording is unchanged.'].join('\n\n'))
console.log(JSON.stringify({verseCount,taggedCount,dictionaryEntries:Object.keys(dictionary).length,unavailableDictionaryIds:manifest.unavailableDictionaryIds}))

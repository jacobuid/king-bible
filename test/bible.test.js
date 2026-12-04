import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bibleBooks,translations,normalizeReading,adjacentChapter,fetchChapter} from '../src/lib/bible.js'
import {getPlan} from '../src/lib/plan.js'
import {readFile} from 'node:fs/promises'

test('reader maps every planned book and chapter to a unique static book ID',()=>{
 assert.equal(bibleBooks.length,66)
 assert.equal(new Set(bibleBooks.map(book=>book.id)).size,66)
 for(const day of getPlan())for(const chapter of day.readings){
  const book=bibleBooks.find(book=>book.name===chapter.book)
  assert.ok(book)
  assert.ok(chapter.chapter<=book.chapters)
  assert.deepEqual(normalizeReading(chapter),{book:chapter.book,chapter:chapter.chapter})
 }
})
test('chapter navigation crosses book and testament boundaries',()=>{
 assert.deepEqual(adjacentChapter({book:'Genesis',chapter:50},1),{book:'Exodus',chapter:1})
 assert.deepEqual(adjacentChapter({book:'Matthew',chapter:1},-1),{book:'Malachi',chapter:4})
 assert.equal(adjacentChapter({book:'Genesis',chapter:1},-1),null)
 assert.equal(adjacentChapter({book:'Revelation',chapter:22},1),null)
})
test('invalid locations are normalized and unknown translations fail before fetching',async()=>{
 assert.deepEqual(normalizeReading({book:'John',chapter:100}),{book:'John',chapter:21})
 assert.deepEqual(normalizeReading({book:'Unknown',chapter:-1}),{book:'Genesis',chapter:1})
 await assert.rejects(fetchChapter({book:'Genesis',chapter:1},'not-a-translation'),/unavailable/)
 for(const other of ['eng_bsb','eng_webu'])await assert.rejects(fetchChapter({book:'Genesis',chapter:1},other),/unavailable/)
})
test('the requested translations and KJV study edition are available',()=>assert.deepEqual(translations.map(item=>item.id),['eng_kjv','eng_kjv_study','eng_nkjv','eng_esv','eng_nlt','eng_niv']))

test('static KJV dataset covers all 66 books, 1189 chapters and 31102 verses',async()=>{
 let chapters=0,verses=0
 for(const book of bibleBooks){
  const data=JSON.parse(await readFile(`public/bible/kjv/${book.id}.json`,'utf8'))
  assert.equal(data.book,book.name);assert.equal(data.chapters.length,book.chapters)
  for(const chapter of data.chapters){chapters++;verses+=chapter.length;assert.ok(chapter.every(text=>typeof text==='string'&&text.trim()))}
 }
 assert.equal(chapters,1189);assert.equal(verses,31102)
})
test('reader loads local static chapters and reuses books across chapter navigation',async()=>{
 let calls=0
 const request=async url=>{calls++;assert.ok(url.startsWith('/bible/kjv/'));return Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))}
 const first=await fetchChapter({book:'Genesis',chapter:1},'eng_kjv',{request})
 assert.deepEqual(first.verses[0],{number:1,text:'In the beginning God created the heaven and the earth.'})
 assert.equal(first.verses.length,31)
 await fetchChapter({book:'Genesis',chapter:2},'eng_kjv',{request})
 assert.equal(calls,1)
 assert.equal(first.attributionUrl,'https://github.com/thiagobodruk/bible')
})
test('failed or malformed book loads can be retried',async()=>{
 for(const broken of [()=>new Response('',{status:503}),()=>Response.json({book:'Wrong',chapters:[]})]){
  let fail=true
  const request=async url=>fail?broken():Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))
  await assert.rejects(fetchChapter({book:'John',chapter:3},'eng_kjv',{request}))
  fail=false
  const chapter=await fetchChapter({book:'John',chapter:3},'eng_kjv',{request})
  assert.match(chapter.verses[15].text,/For God so loved the world/)
 }
})

test('all translation datasets cover every book and chapter; switching versions keeps separate caches',async()=>{
 let calls=0
 const request=async url=>{calls++;return Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))}
 const firstLines=[]
 for(const version of translations){
  for(const book of bibleBooks){
   const data=JSON.parse(await readFile(`public/bible/${version.code}/${book.id}.json`,'utf8'))
   assert.equal(data.book,book.name);assert.equal(data.chapters.length,book.chapters)
   assert.ok(data.chapters.every(chapter=>chapter.length>0&&chapter.every(text=>typeof text==='string'&&text.trim())))
  }
  const chapter=await fetchChapter({book:'John',chapter:5},version.id,{request})
  assert.equal(chapter.translation,version.label)
  firstLines.push(chapter.verses[0].text)
  assert.ok(chapter.verses.every(verse=>verse.number!==null))
 }
 assert.equal(calls,translations.length);assert.ok(new Set(firstLines).size>1)
 await fetchChapter({book:'John',chapter:6},'eng_niv',{request})
 assert.equal(calls,translations.length)
})

test('verified modern numbering keeps John 5:5 after omitted 5:4 and Acts 8:38 after omitted 8:37',async()=>{
 const request=async url=>Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))
 for(const version of ['eng_esv','eng_nlt','eng_niv']){
  const john=await fetchChapter({book:'John',chapter:5},version,{request})
  assert.equal(john.verses.find(v=>Number(v.number)===4).omitted,true)
  assert.match(john.verses.find(v=>Number(v.number)===5).text,/thirty[- ]eight|thirty and eight/i)
  assert.equal(Number(john.verses.at(-1).number),47)
  const acts=await fetchChapter({book:'Acts',chapter:8},version,{request})
  assert.equal(acts.verses.find(v=>Number(v.number)===37).omitted,true)
  assert.ok(acts.verses.find(v=>Number(v.number)===38).text.length>0)
  const romans=await fetchChapter({book:'Romans',chapter:16},version,{request})
  assert.equal(romans.verses.find(v=>Number(v.number)===24).omitted,true)
  assert.equal(Number(romans.verses.at(-1).number),27)
 }
})
test('NLT census tables preserve combined ranges and restored rows',async()=>{
 const request=async url=>Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))
 const first=await fetchChapter({book:'Numbers',chapter:1},'eng_nlt',{request})
 assert.equal(first.verses.length,42)
 assert.ok(first.verses.every(v=>!v.omitted))
 assert.match(first.verses.find(v=>v.number==='22–23').text,/Simeon/)
 assert.equal(first.verses.at(-1).number,'54')
 const second=await fetchChapter({book:'Numbers',chapter:2},'eng_nlt',{request})
 assert.equal(second.verses.length,22)
 assert.match(second.verses.find(v=>v.number==='5–6').text,/Issachar/)
 assert.equal(second.verses.at(-1).number,'34')
})
test('all verified exceptional chapter labels exactly match published numbering metadata',async()=>{
 const audit=JSON.parse(await readFile('public/bible/numbering-audit.json','utf8'))
 const request=async url=>Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))
 assert.equal(audit.chapters.length,52)
 for(const expected of audit.chapters){
  const result=await fetchChapter({book:expected.book,chapter:expected.chapter},`eng_${expected.translation}`,{request})
  assert.deepEqual(result.verses.filter(v=>!v.omitted).map(v=>String(v.number).replace('–','-')),expected.labels)
  assert.deepEqual(result.verses.filter(v=>v.omitted).map(v=>v.number),expected.omitted)
  if(expected.omitted.length){
   const comparison=await fetchChapter({book:expected.book,chapter:expected.chapter},'eng_kjv',{request})
   for(const number of expected.omitted)assert.ok(comparison.verses.find(v=>v.number===number)?.text.trim(),'Every drawer comparison must point to the matching KJV verse')
  }
 }
})

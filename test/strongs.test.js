import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {bibleBooks,fetchChapter} from '../src/lib/bible.js'
import {fetchStrongs} from '../src/lib/strongs.js'

const local=async url=>Response.json(JSON.parse(await readFile(`public${url.split('?')[0]}`,'utf8')))
test('study edition preserves all canonical verse numbers and every clickable tag resolves',async()=>{
 const shards=new Map()
 let verses=0
 for(const book of bibleBooks){
  const study=JSON.parse(await readFile(`public/bible/kjv-study/${book.id}.json`,'utf8'))
  const kjv=JSON.parse(await readFile(`public/bible/kjv/${book.id}.json`,'utf8'))
  assert.equal(study.book,book.name);assert.equal(study.study.length,book.chapters)
  for(const [ci,chapter] of study.study.entries()){
   assert.equal(chapter.length,kjv.chapters[ci].length)
   for(const [vi,tokens] of chapter.entries()){
    verses++
    assert.equal(tokens.map(token=>token.text).join('').trim(),study.chapters[ci][vi])
    assert.ok(!study.chapters[ci][vi].includes('<note'))
    for(const token of tokens)for(const id of token.strongs||[]){
     assert.match(id,/^[HG][1-9]\d*$/)
     const shard=`${id[0]}${Math.floor(Number(id.slice(1))/100)}`
     if(!shards.has(shard))shards.set(shard,JSON.parse(await readFile(`public/bible/strongs/${shard}.json`,'utf8')))
     const entry=shards.get(shard)[id]
     assert.ok(entry?.lemma,`${book.name} ${ci+1}:${vi+1} ${id}`)
     assert.ok([entry.strongs_def,entry.derivation,entry.kjv_def].some(value=>typeof value==='string'&&value.trim()))
     assert.ok(!entry.lemma.includes('\ufffd'))
    }
   }
  }
 }
 assert.equal(verses,31102)
})
test('Genesis God and John Word use their Hebrew and Greek source tags',async()=>{
 const genesis=await fetchChapter({book:'Genesis',chapter:1},'eng_kjv_study',{request:local})
 assert.equal(genesis.verses[0].text,'In the beginning God created the heaven and the earth.')
 assert.deepEqual(genesis.verses[0].tokens.find(token=>token.text==='God').strongs,['H430'])
 const john=await fetchChapter({book:'John',chapter:1},'eng_kjv_study',{request:local})
 assert.ok(john.verses[0].tokens.some(token=>token.text.includes('Word')&&token.strongs.includes('G3056')))
 const [god,word]=await fetchStrongs(['H430','G3056'],{request:local})
 assert.match(god.lemma,/[\u0590-\u05ff]/);assert.match(word.lemma,/[\u0370-\u03ff\u1f00-\u1fff]/)
 assert.match(word.kjv_def,/word/)
 const [pronoun]=await fetchStrongs(['G1473'],{request:local})
 assert.equal(pronoun.strongs_def,undefined)
 assert.match(pronoun.derivation,/pronoun/)
})
test('dictionary shards are cached, bad IDs rejected and failed requests retry',async()=>{
 let calls=0,fail=true
 const request=async url=>{calls++;return fail?new Response('',{status:503}):local(url)}
 await assert.rejects(fetchStrongs(['G3056'],{request}))
 fail=false
 await fetchStrongs(['G3056','G3056'],{request})
 await fetchStrongs(['G3056'],{request})
 assert.equal(calls,2)
 await assert.rejects(fetchStrongs(['../secret'],{request}))
 assert.equal(calls,2)
})

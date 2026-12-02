import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bibleBooks,translations,normalizeReading,adjacentChapter,fetchChapter} from '../src/lib/bible.js'
import {getPlan} from '../src/lib/plan.js'

test('reader maps every planned book and chapter to a unique fetch.bible book ID',()=>{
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
test('KJV is the only available translation',()=>assert.deepEqual(translations,[{id:'eng_kjv',label:'King James Version (KJV)'}]))

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapterPath,resolveRoute,pagePaths} from '../src/lib/routes.js'
import {bibleBooks} from '../src/lib/bible.js'

test('each menu has a URL route',()=>{
 for(const [tab,path] of Object.entries(pagePaths))assert.equal(resolveRoute(path).tab,tab)
})
test('every book chapter has a round-trippable direct route',()=>{
 for(const book of bibleBooks)for(const chapter of [1,book.chapters]){
  const reading={book:book.name,chapter}
  assert.deepEqual(resolveRoute(chapterPath(reading)),{tab:'Bible',reading})
 }
 assert.equal(chapterPath({book:'1 Samuel',chapter:3}),'/bible/1-samuel/3')
 assert.deepEqual(resolveRoute('/bible/jhn/3'),{tab:'Bible',reading:{book:'John',chapter:3}})
})
test('invalid paths and chapter numbers resolve to not found',()=>{
 for(const path of ['/unknown','/bible/john/0','/bible/john/22','/bible/missing/1','/bible/john/1.5','/bible/john/nope','/progress/nested'])assert.equal(resolveRoute(path),null)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createVerseNote} from '../src/lib/verse-notes.js'

test('John 5 note shows just the omitted ending of verse 3 and the full KJV verse 4',async()=>{
 const chapter=JSON.parse(await readFile('public/bible/kjv/jhn.json','utf8')).chapters[4]
 const note=createVerseNote({book:'John',chapter:5,number:4},chapter.map((text,index)=>({number:index+1,text})))
 assert.equal(note.passages[0].text,'…waiting for the moving of the water.')
 assert.equal(note.passages[1].text,chapter[3])
 assert.deepEqual(note.passages.map(p=>p.number),[3,4])
 assert.match(note.summary,/verse 3 and all of verse 4/)
})
test('other omissions show a short introduction and only the requested verse',()=>{
 assert.deepEqual(createVerseNote({book:'Acts',chapter:8,number:37},[{number:36,text:'Before'},{number:37,text:'Omitted text'},{number:38,text:'After'}]),{summary:'Some manuscripts include verse 37:',passages:[{number:37,text:'Omitted text'}]})
 assert.throws(()=>createVerseNote({book:'John',chapter:5,number:4},[]),/unavailable/)
})

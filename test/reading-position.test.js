import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadReadingPosition,saveReadingPosition} from '../src/lib/reading-position.js'

function storage(){const values=new Map();return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}}
test('reading position survives reopening and stays separate for each account',()=>{
 const saved=storage()
 saveReadingPosition('one',{book:'John',chapter:5},saved)
 saveReadingPosition('two',{book:'Psalms',chapter:119},saved)
 assert.deepEqual(loadReadingPosition('one',saved),{book:'John',chapter:5})
 assert.deepEqual(loadReadingPosition('two',saved),{book:'Psalms',chapter:119})
 assert.deepEqual(loadReadingPosition('new',saved),{book:'Genesis',chapter:1})
})
test('invalid saved books, chapter numbers and blocked storage recover safely',()=>{
 const saved=storage()
 for(const reading of [{book:'Unknown',chapter:5},{book:'John',chapter:22},{book:'John',chapter:0},{book:'John',chapter:'5'}]){
  saveReadingPosition('one',reading,saved)
  assert.deepEqual(loadReadingPosition('one',saved),{book:'Genesis',chapter:1})
 }
 assert.deepEqual(loadReadingPosition('one',{getItem(){throw Error('Blocked')}}),{book:'Genesis',chapter:1})
 assert.doesNotThrow(()=>saveReadingPosition('one',{book:'John',chapter:5},{setItem(){throw Error('Blocked')}}))
})

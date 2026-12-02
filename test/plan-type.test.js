import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getPlan,completedChapters,changePlanType,changePlanYears,statistics,toggleChapter,validProgress} from '../src/lib/plan.js'

for(const type of ['canonical','chronological'])for(const years of [1,2,3]){
 test(`${type} ${years}-year plan covers every chapter exactly once`,()=>{
  const plan=getPlan(years,type),readings=plan.flatMap(day=>day.readings)
  assert.equal(plan.length,365*years)
  assert.ok(plan.every(day=>day.readings.length))
  assert.equal(readings.length,1189)
  assert.equal(new Set(readings.map(chapter=>chapter.id)).size,1189)
  assert.equal(readings[0].id,1)
  assert.equal(readings.at(-1).id,1189)
  const complete={planYears:years,planType:type,completed:plan.map(day=>day.day),startDate:'2026-12-01'}
  assert.ok(validProgress(complete))
  assert.deepEqual(statistics(complete.completed,[],years,type),{total:100,old:100,new:100})
 })
}
test('chronological order places Job between early Genesis and the patriarch narratives',()=>{
 const readings=getPlan(1,'chronological').flatMap(day=>day.readings)
 assert.deepEqual(readings.slice(10,13).map(chapter=>[chapter.book,chapter.chapter]),[['Genesis',11],['Job',1],['Job',2]])
 assert.deepEqual(readings.slice(52,54).map(chapter=>[chapter.book,chapter.chapter]),[['Job',42],['Genesis',12]])
 assert.notDeepEqual(readings.map(chapter=>chapter.id),getPlan().flatMap(day=>day.readings.map(chapter=>chapter.id)))
})
test('switching plan type and duration preserves legacy and partial chapter progress',()=>{
 let data=toggleChapter({completed:[1,44],startDate:'2026-12-01'},1189)
 const before=completedChapters(data)
 for(const type of ['chronological','canonical']){
  data=changePlanType(data,type)
  for(const years of [3,2,1]){
   data=changePlanYears(data,years)
   assert.deepEqual(completedChapters(data),before)
   assert.equal(data.planType,type)
   assert.ok(validProgress(data))
  }
 }
 assert.equal(data.startDate,'2026-12-01')
})
test('invalid plan types are rejected and old saves default to canonical',()=>{
 const old={completed:[1],startDate:'2026-12-01'}
 assert.ok(validProgress(old))
 assert.deepEqual(completedChapters(old),completedChapters({...old,planType:'canonical'}))
 for(const planType of ['unknown',null,1])assert.equal(validProgress({...old,planType}),false)
})

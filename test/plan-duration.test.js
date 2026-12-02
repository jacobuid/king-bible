import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getPlan,changePlanYears,completedChapters,validProgress,statistics,toggleChapter} from '../src/lib/plan.js'
import {weekForDate,dateForDay} from '../src/lib/calendar.js'

for(const years of [1,2,3]){
 test(`${years}-year plan covers each chapter exactly once with no empty days`,()=>{
  const plan=getPlan(years),readings=plan.flatMap(day=>day.readings)
  assert.equal(plan.length,365*years)
  assert.equal(readings.length,1189)
  assert.equal(new Set(readings.map(chapter=>chapter.id)).size,1189)
  assert.ok(plan.every(day=>day.readings.length>0))
  assert.equal(readings[0].id,1)
  assert.equal(readings.at(-1).id,1189)
 })
 test(`${years}-year completion and payload use the selected duration`,()=>{
  const plan=getPlan(years)
  const data={planYears:years,startDate:'2026-12-01',completed:plan.map(day=>day.day),chapters:Array.from({length:1189},(_,i)=>i+1)}
  assert.ok(validProgress(data))
  assert.ok(JSON.stringify(data).length<16000)
  assert.deepEqual(statistics(data.completed,data.chapters,years),{total:100,old:100,new:100})
  const next=toggleChapter(data,1189)
  assert.equal(next.completed.length,365*years-1)
  assert.ok(!completedChapters(next).has(1189))
 })
}
test('changing duration retains legacy completed days and partial chapters through a round trip',()=>{
 const legacy={completed:[1,2,44],chapters:[1189],startDate:'2026-12-01'}
 const before=completedChapters(legacy)
 for(const years of [2,3,1]){
  const next=changePlanYears(legacy,years)
  assert.deepEqual(completedChapters(next),before)
  assert.equal(next.startDate,legacy.startDate)
  assert.ok(validProgress(next))
  const back=changePlanYears(next,1)
  assert.deepEqual(completedChapters(back),before)
 }
})
test('invalid durations and out-of-range day IDs are rejected',()=>{
 const base={completed:[],startDate:'2026-12-01'}
 for(const planYears of [0,4,'2',null])assert.equal(validProgress({...base,planYears}),false)
 assert.equal(validProgress({...base,planYears:2,completed:[731]}),false)
 assert.equal(validProgress({...base,planYears:3,completed:[1096]}),false)
 assert.equal(validProgress({...base,planYears:3,completed:[1095]}),true)
})
test('calendar includes readings beyond day 365 and stops at the selected plan end',()=>{
 const start='2026-12-01',end=dateForDay(1095,start)
 const week=weekForDate(end,start,1095)
 assert.equal(week.find(day=>day.date===end).inPlan,true)
 assert.ok(week.filter(day=>day.day>1095).every(day=>!day.inPlan))
 assert.equal(weekForDate(dateForDay(730,start),start,730).find(day=>day.day===730).inPlan,true)
})

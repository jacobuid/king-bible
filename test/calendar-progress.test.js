import {test} from 'node:test'
import assert from 'node:assert/strict'
import {completedChapters,toggleChapter,validProgress,statistics,plan} from '../src/lib/plan.js'
import {addDays,dateForDay,planDay,weekForDate,daysForDate,planPace} from '../src/lib/calendar.js'

test('plan pace compares completed days with the schedule and clamps plan boundaries',()=>{
 assert.equal(planPace('2026-12-04','2026-12-01',365,4),'On track')
 assert.equal(planPace('2026-12-04','2026-12-01',365,2),'2 days behind')
 assert.equal(planPace('2026-12-04','2026-12-01',365,5),'1 day ahead')
 assert.equal(planPace('2026-11-30','2026-12-01',365,0),'On track')
 assert.equal(planPace('2028-01-01','2026-12-01',365,364),'1 day behind')
})

test('five-day calendar keeps every selected day visible, including plan boundaries',()=>{
 for(let day=1;day<=365;day++){
  const days=daysForDate(dateForDay(day,'2026-12-01'),'2026-12-01',365,5)
  assert.equal(days.length,5)
  assert.ok(days.some(entry=>entry.day===day))
  assert.ok(days.every(entry=>entry.inPlan&&entry.day>=1&&entry.day<=365))
 }
 assert.deepEqual(daysForDate('2026-12-01','2026-12-01'),weekForDate('2026-12-01','2026-12-01'))
})

test('weekly calendar starts Monday and handles year boundaries',()=>{
 const week=weekForDate('2026-12-31','2026-12-31')
 assert.equal(week[0].date,'2026-12-28')
 assert.equal(week[6].date,'2027-01-03')
 assert.equal(week[2].inPlan,false)
 assert.deepEqual(week[3],{date:'2026-12-31',day:1,inPlan:true})
 assert.equal(week[4].day,2)
})
test('calendar day arithmetic is unaffected by DST and leap days',()=>{
 assert.equal(addDays('2026-03-08',1),'2026-03-09')
 assert.equal(addDays('2028-02-28',1),'2028-02-29')
 assert.equal(planDay('2026-11-02','2026-11-01'),2)
 assert.equal(dateForDay(365,'2026-01-01'),'2026-12-31')
})
test('partial chapter saves complete a day only after its last reading',()=>{
 let data={completed:[],startDate:'2026-12-01'}
 data=toggleChapter(data,1)
 assert.deepEqual(data.completed,[])
 assert.equal(completedChapters(data).size,1)
 assert.ok(validProgress(JSON.parse(JSON.stringify(data))))
 for(const chapter of plan[0].readings.slice(1))data=toggleChapter(data,chapter.id)
 assert.deepEqual(data.completed,[1])
 data=toggleChapter(data,1)
 assert.deepEqual(data.completed,[])
 assert.equal(completedChapters(data).has(1),false)
})
test('existing day-only saves migrate without losing completed chapters',()=>{
 const legacy={completed:[1,2],startDate:'2026-12-01'}
 const previous=completedChapters(legacy)
 const next=toggleChapter(legacy,1)
 assert.equal(completedChapters(next).size,previous.size-1)
 assert.deepEqual(next.completed,[2])
 assert.ok(validProgress(next))
})
test('chapter state rejects invalid IDs and full-year payload fits the API limit',()=>{
 const base={completed:[],startDate:'2026-12-01'}
 for(const chapters of [[0],[1190],[1,1],['1']])assert.equal(validProgress({...base,chapters}),false)
 const chapters=Array.from({length:1189},(_,i)=>i+1)
 const all={...base,completed:plan.map(d=>d.day),chapters}
 assert.ok(JSON.stringify(all).length<16000)
 assert.deepEqual(statistics(all.completed,chapters),{total:100,old:100,new:100})
})

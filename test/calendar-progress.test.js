import {test} from 'node:test'
import assert from 'node:assert/strict'
import {completedChapters,toggleChapter,validProgress,statistics,plan} from '../src/lib/plan.js'
import {addDays,dateForDay,planDay,weekForDate} from '../src/lib/calendar.js'
import {dailyVerse} from '../src/lib/daily-verse.js'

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
test('verse of the day is stable for a date and rotates the next day',()=>{
 assert.deepEqual(dailyVerse('2026-12-01'),dailyVerse('2026-12-01'))
 assert.notDeepEqual(dailyVerse('2026-12-01'),dailyVerse('2026-12-02'))
})

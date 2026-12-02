import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recordCompletion,validAwards,awardRange} from '../src/lib/awards.js'
import {toggleChapter,validProgress,changePlanYears,changePlanType,getPlan} from '../src/lib/plan.js'

test('completion awards use completion year and selected plan duration',()=>{
 for(const years of [1,2,3]){
  const data={completed:Array.from({length:365*years},(_,i)=>i+1),planYears:years,startDate:'2024-01-01'}
  const result=recordCompletion(data,'2026-12-02')
  assert.deepEqual(result.awards,[{year:2026,years,completedOn:'2026-12-02'}])
  assert.deepEqual(recordCompletion(result,'2026-12-03'),result)
  assert.ok(validProgress(result))
 }
 assert.equal(awardRange(2026,3),'2024–2026')
 assert.equal(awardRange(2027,1),'2027')
})
test('incomplete plans do not earn awards and prior awards survive plan changes',()=>{
 const data={startDate:'2026-01-01',completed:[1],awards:[{year:2025,years:1,completedOn:'2025-12-31'}]}
 assert.equal(recordCompletion(data,'2026-12-02'),data)
 assert.deepEqual(changePlanYears(changePlanType(data,'chronological'),3).awards,data.awards)
})
test('checking the last unread chapter earns an award and unchecking retains it',()=>{
 const plan=getPlan()
 const last=plan.at(-1).readings.at(-1).id
 const data={startDate:'2026-01-01',completed:[],chapters:Array.from({length:1189},(_,i)=>i+1).filter(id=>id!==last)}
 const complete=toggleChapter(data,last)
 assert.equal(complete.awards.length,1)
 assert.equal(complete.awards[0].years,1)
 assert.deepEqual(toggleChapter(complete,last).awards,complete.awards)
})
test('award payload validation rejects duplicates and malformed records',()=>{
 const award={year:2026,years:1,completedOn:'2026-12-02'}
 assert.ok(validAwards(undefined));assert.ok(validAwards([award]))
 for(const awards of [[award,award],[{...award,years:4}],[{...award,year:2027}],[{...award,completedOn:'bad'}],{}])assert.equal(validAwards(awards),false)
})

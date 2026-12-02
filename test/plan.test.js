import {test} from 'node:test'
import assert from 'node:assert/strict'
import {plan,statistics,validProgress} from '../src/lib/plan.js'
test('365 days cover all 1189 chapters exactly once in canonical order',()=>{const all=plan.flatMap(d=>d.readings);assert.equal(plan.length,365);assert.equal(all.length,1189);assert.equal(new Set(all.map(c=>`${c.book}:${c.chapter}`)).size,1189);assert.deepEqual(all[0],{book:'Genesis',chapter:1,testament:'old',id:1});assert.equal(all.at(-1).chapter,22);assert.equal(all.at(-1).book,'Revelation')})
test('progress derives from completed days and testament chapter counts',()=>{assert.deepEqual(statistics([]),{total:0,old:0,new:0});assert.deepEqual(statistics(plan.map(d=>d.day)),{total:100,old:100,new:100})})
test('reject malformed and duplicate progress',()=>{assert.ok(validProgress({completed:[1,365],startDate:'2026-12-01'}));for(const completed of [[0],[366],[1,1],['1']])assert.ok(!validProgress({completed,startDate:'2026-12-01'}))})

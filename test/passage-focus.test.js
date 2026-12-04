import {test} from 'node:test'
import assert from 'node:assert/strict'
import {focusPassageSelection} from '../src/lib/passage-focus.js'

test('current book is centered inside its own scrolling panel without scrolling the page',()=>{
 let focusOptions
 const selected={getBoundingClientRect:()=>({top:1100,height:44}),focus:options=>{focusOptions=options}}
 const grid={scrollTop:0,clientHeight:280,scrollHeight:1800,getBoundingClientRect:()=>({top:100}),querySelector:()=>selected}
 focusPassageSelection(grid)
 assert.equal(grid.scrollTop,882)
 assert.deepEqual(focusOptions,{preventScroll:true})
})
test('chapter focus clamps at the start and end of the grid and handles an empty grid',()=>{
 for(const [top,expected] of [[0,0],[2000,1520]]){
  const selected={getBoundingClientRect:()=>({top,height:44}),focus(){}}
  const grid={scrollTop:0,clientHeight:280,scrollHeight:1800,getBoundingClientRect:()=>({top:0}),querySelector:()=>selected}
  focusPassageSelection(grid)
  assert.equal(grid.scrollTop,expected)
 }
 assert.doesNotThrow(()=>focusPassageSelection(null))
 assert.doesNotThrow(()=>focusPassageSelection({querySelector:()=>null}))
})

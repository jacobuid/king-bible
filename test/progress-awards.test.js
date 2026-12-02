import {after,test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdir,writeFile,rm,access} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'

const output=resolve('.npm-cache',`progress-awards-test-${process.pid}.mjs`)
await mkdir(resolve('.npm-cache'),{recursive:true})
const bundle=await build({entryPoints:['src/components/progress-awards.jsx'],bundle:true,write:false,platform:'node',format:'esm',packages:'external',jsx:'automatic',alias:{'@':resolve('src')},define:{'import.meta.env.BASE_URL':JSON.stringify('/king-bible/')}})
await writeFile(output,bundle.outputFiles[0].text)
const {ProgressAwards}=await import(pathToFileURL(output).href)
after(()=>rm(output,{force:true}))
function render(path,awards=[]){return renderToStaticMarkup(React.createElement(MemoryRouter,{initialEntries:[path]},React.createElement(ProgressAwards,{awards})))}

test('mock preview shows exactly three earned badges without changing real award data',()=>{
 const awards=Object.freeze([])
 const html=render('/progress?previewAwards=1',awards)
 assert.equal((html.match(/reading-award is-earned/g)||[]).length,3)
 assert.match(html,/Preview with three sample earned badges/)
 assert.match(html,/2026-1-year.png/);assert.match(html,/2026-2-year.png/);assert.match(html,/2026-3-year.png/)
 assert.deepEqual(awards,[])
 assert.equal((render('/progress',awards).match(/reading-award is-earned/g)||[]).length,0)
})
test('live view reveals only earned artwork and uses blank circles for unearned awards',async()=>{
 const html=render('/progress',[{year:2030,years:2,completedOn:'2030-12-02'}])
 assert.equal((html.match(/reading-award is-earned/g)||[]).length,1)
 assert.doesNotMatch(html,/Preview with three sample/)
 assert.equal((html.match(/class="award-placeholder"/g)||[]).length,1)
 assert.match(html,/2030-2-year.png/)
 assert.doesNotMatch(html,/2026-1-year.png|2026-2-year.png|2026-3-year.png/)
 const empty=render('/progress')
 assert.equal((empty.match(/class="award-placeholder"/g)||[]).length,1)
 assert.match(empty,/How reading awards work/)
 assert.doesNotMatch(empty,/2026 awards|2027 awards|2028 awards|2029 awards|2030 awards/)
 assert.doesNotMatch(empty,/<img|1-year plan|2-year plan|3-year plan/)
 for(const year of [2026,2027,2028,2029,2030])for(const duration of [1,2,3]){
  const name=`${year}-${duration}-year.png`
  await access(resolve('public/images/awards',name))
 }
})

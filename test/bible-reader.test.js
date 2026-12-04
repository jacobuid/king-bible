import {after,test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdir,writeFile,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'

const output=resolve('.npm-cache',`bible-reader-test-${process.pid}.mjs`)
await mkdir(resolve('.npm-cache'),{recursive:true})
const bundle=await build({entryPoints:['src/components/bible-reader.jsx'],bundle:true,write:false,platform:'node',format:'esm',packages:'external',jsx:'automatic',alias:{'@':resolve('src')},define:{'import.meta.env':JSON.stringify({BASE_URL:'/'})}})
await writeFile(output,bundle.outputFiles[0].text)
const {BibleReader}=await import(pathToFileURL(output).href)
const original=globalThis.localStorage
after(async()=>{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original;await rm(output,{force:true})})
function render(book,chapter){return renderToStaticMarkup(React.createElement(BibleReader,{reading:{book,chapter},onNavigate(){}}))}

test('saved translation is restored on new reader mounts and different chapters',()=>{
 for(const version of ['eng_kjv','eng_kjv_study','eng_nkjv','eng_esv','eng_nlt','eng_niv']){
  globalThis.localStorage={getItem(key){assert.equal(key,'king-bible:translation');return version}}
  for(const reading of [['Genesis',1],['John',3]])assert.match(render(...reading),new RegExp(`value="${version}" selected=""`))
 }
})
test('invalid or unavailable saved preferences safely fall back to KJV',()=>{
 for(const storage of [{getItem:()=>null},{getItem:()=>'removed-version'},{getItem(){throw Error('Blocked')}}]){
  globalThis.localStorage=storage
  assert.match(render('Genesis',1),/value="eng_kjv" selected=""/)
 }
})

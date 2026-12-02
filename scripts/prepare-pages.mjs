import fs from 'node:fs'
import {loadEnv} from 'vite'

const base=process.env.VITE_BASE_PATH||loadEnv('production',process.cwd(),'VITE_').VITE_BASE_PATH||'/'
if(!base.startsWith('/')||!base.endsWith('/')||base.includes('//'))throw Error('VITE_BASE_PATH must be an absolute path ending with /')
// GitHub Pages serves this document for nested routes. Recover at the app root
// first so assets load, then restore the requested clean URL before React mounts.
fs.writeFileSync('dist/404.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>King Bible</title></head><body><script>
const base=${JSON.stringify(base)};
if(location.pathname.startsWith(base)){
 const route='/'+location.pathname.slice(base.length)+location.search+location.hash;
 location.replace(base+'?_route='+encodeURIComponent(route));
}else{location.replace(base)}
</script><noscript>Enable JavaScript to open King Bible.</noscript></body></html>`)

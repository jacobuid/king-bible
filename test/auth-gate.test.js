import {after, test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdir, writeFile, rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {AuthProvider} from '@jacobuid/king-auth'

const output = resolve('.npm-cache', `auth-gate-test-${process.pid}.mjs`)
await mkdir(resolve('.npm-cache'), {recursive:true})
const bundle = await build({
  entryPoints:['src/components/auth-gate.jsx'], bundle:true, write:false,
  platform:'node', format:'esm', packages:'external', jsx:'automatic',
  alias:{'@':resolve('src')},
})
await writeFile(output, bundle.outputFiles[0].text)
const {AuthGate} = await import(pathToFileURL(output).href)
after(() => rm(output, {force:true}))

function render(auth) {
  let mounted = false
  function PrivateScreen() { mounted = true; return React.createElement('p', null, 'Private reading plan') }
  const html = renderToStaticMarkup(React.createElement(AuthProvider, null,
    React.createElement(AuthGate, {auth}, React.createElement(PrivateScreen))))
  return {html, mounted}
}

test('session checking never mounts protected screens, even with a cached user', () => {
  const {html,mounted} = render({isLoading:true,isSignedIn:true,user:{id:'reader',emailVerified:true}})
  assert.equal(mounted,false)
  assert.match(html,/Checking your King Auth session/)
  assert.doesNotMatch(html,/Private reading plan/)
})

test('signed-out users see King Auth sign-in and recovery links only', () => {
  const {html,mounted} = render({isLoading:false,isSignedIn:false,user:null})
  assert.equal(mounted,false)
  for(const text of ['Forgot password?','Verify email','type="password"']) assert.ok(html.includes(text))
  assert.doesNotMatch(html,/Create an account/)
  assert.doesNotMatch(html,/Welcome to King Bible/)
  assert.doesNotMatch(html,/Private reading plan/)
})

test('unverified users must verify their email before protected screens mount', () => {
  const {html,mounted} = render({isLoading:false,isSignedIn:true,user:{id:'reader',email:'reader@example.com',emailVerified:false}})
  assert.equal(mounted,false)
  assert.match(html,/Verify your email/)
})

test('a verified signed-in user can render the app; sign-out unmounts it', () => {
  const signedIn = render({isLoading:false,isSignedIn:true,user:{id:'reader',emailVerified:true}})
  assert.equal(signedIn.mounted,true)
  assert.match(signedIn.html,/Private reading plan/)
  assert.equal(render({isLoading:false,isSignedIn:false,user:null}).mounted,false)
})

test('failed session checks and missing identity keep the app gated', () => {
  assert.equal(render({isLoading:false,isSignedIn:false,user:null,error:new Error('Session unavailable')}).mounted,false)
  assert.equal(render({isLoading:false,isSignedIn:true,user:null}).mounted,false)
})

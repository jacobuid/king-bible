import React from 'react'
import {BrowserRouter} from 'react-router-dom'
import {createRoot} from 'react-dom/client'
import {AuthProvider} from '@jacobuid/king-auth'
import App from './App'
import './index.css'
import './layout.css'
import './theme.css'
import './plan-page.css'
import './bible-reader.css'
import {applyAppearance,loadAppearance} from './lib/appearance'
applyAppearance(loadAppearance())
const base=import.meta.env.BASE_URL
const restored=new URLSearchParams(location.search).get('_route')
if(restored?.startsWith('/')&&!restored.startsWith('//'))history.replaceState(null,'',base+restored.slice(1))
createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter basename={base}><AuthProvider sessionCheck="startup" appName="King Bible" appPath={new URL(import.meta.env.BASE_URL,location.href).pathname}><App/></AuthProvider></BrowserRouter></React.StrictMode>)

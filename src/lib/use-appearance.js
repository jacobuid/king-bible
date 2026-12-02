import {useLayoutEffect, useState} from 'react'
import {appearanceKey, loadAppearance, normalizeAppearance, applyAppearance} from './appearance'

export function useAppearance() {
  const [appearance,setAppearance] = useState(loadAppearance)
  useLayoutEffect(() => {
    applyAppearance(appearance)
    try { localStorage.setItem(appearanceKey,JSON.stringify(appearance)) } catch { /* Keep session preferences. */ }
  },[appearance])
  return [appearance, patch => setAppearance(current => normalizeAppearance({...current,...patch}))]
}

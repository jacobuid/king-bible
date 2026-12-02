import {useState} from 'react'

export const textSizes = {
  standard: {label: 'Standard (100%)', scale: 1},
  large: {label: 'Large (125%)', scale: 1.25},
  extraLarge: {label: 'Extra large (150%)', scale: 1.5},
}
const storageKey = 'king-bible:text-size'

export function useTextSize() {
  const [size, setSize] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return Object.hasOwn(textSizes, saved) ? saved : 'standard'
    } catch {
      return 'standard'
    }
  })

  function changeSize(next) {
    if (!Object.hasOwn(textSizes, next)) return
    setSize(next)
    try { localStorage.setItem(storageKey, next) } catch { /* Keep the setting for this session. */ }
  }

  return [size, changeSize]
}

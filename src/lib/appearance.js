export const appearanceKey = 'king-bible:appearance'
export const defaultAppearance = {mode:'light', primary:'#c65e18', secondary:'#f7e9dc', tertiary:'#e48825'}
export const isHexColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

export function normalizeAppearance(value) {
  return Object.fromEntries(Object.entries(defaultAppearance).map(([key,fallback]) => [key,
    key === 'mode' ? (['light','dark'].includes(value?.mode) ? value.mode : fallback)
      : (isHexColor(value?.[key]) ? value[key].toLowerCase() : fallback),
  ]))
}

export function loadAppearance() {
  try { return normalizeAppearance(JSON.parse(localStorage.getItem(appearanceKey))) }
  catch { return {...defaultAppearance} }
}

// Use the higher-contrast text color on user-selected solid backgrounds.
export function contrastText(hex) {
  const channels = hex.slice(1).match(/../g).map(value => parseInt(value,16)/255)
    .map(value => value <= .04045 ? value/12.92 : ((value+.055)/1.055)**2.4)
  const luminance = channels[0]*.2126 + channels[1]*.7152 + channels[2]*.0722
  return (luminance+.05)/.05 >= 1.05/(luminance+.05) ? '#000000' : '#ffffff'
}

export function applyAppearance(settings) {
  const root = document.documentElement
  root.dataset.theme = settings.mode
  root.classList.toggle('dark', settings.mode === 'dark')
  for (const key of ['primary','secondary','tertiary']) {
    root.style.setProperty(`--${key}`, settings[key])
    root.style.setProperty(`--${key}-foreground`, contrastText(settings[key]))
  }
}

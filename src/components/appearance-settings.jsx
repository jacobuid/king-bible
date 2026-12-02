import {Palette} from 'lucide-react'
import {Card} from './ui/card'
import {Button} from './ui/button'
import {defaultAppearance} from '../lib/appearance'

const colors = [
  ['primary','Primary','Buttons, links, and progress'],
  ['secondary','Secondary','Selected navigation and highlighted cards'],
  ['tertiary','Tertiary','Progress gradients and decorative accents'],
]

export function AppearanceSettings({appearance,onChange,children}) {
  return <Card className="settings-card appearance-settings">
    <h3><Palette size={21}/> App Appearance</h3>
    <label className="field" htmlFor="theme-mode">Theme
      <select id="theme-mode" value={appearance.mode} onChange={e => onChange({mode:e.target.value})}>
        <option value="light">Light</option><option value="dark">Dark</option>
      </select>
    </label>
    {children}
    <fieldset className="color-fields"><legend>App colors</legend>
      {colors.map(([key,label,description]) => <div className="color-field" key={key}>
        <label htmlFor={`color-${key}`}><strong>{label}</strong><small id={`color-${key}-help`}>{description}</small></label>
        <input id={`color-${key}`} type="color" value={appearance[key]} onChange={e => onChange({[key]:e.target.value})} aria-describedby={`color-${key}-help`}/>
        <output htmlFor={`color-${key}`}>{appearance[key]}</output>
      </div>)}
    </fieldset>
    <div className="palette-preview" aria-label="Color preview"><span className="preview-primary">Primary</span><span className="preview-secondary">Secondary</span><span className="preview-tertiary">Tertiary</span></div>
    <Button variant="outline" onClick={() => onChange({primary:defaultAppearance.primary,secondary:defaultAppearance.secondary,tertiary:defaultAppearance.tertiary})}>Reset colors</Button>
    <p className="muted fineprint">Changes apply immediately across the app and sign-in screen. Saved on this device.</p>
  </Card>
}

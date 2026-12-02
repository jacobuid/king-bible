import {useId} from 'react'
import {textSizes} from '../lib/text-size'

export function TextSizeControl({value,onChange}){
  const id=useId()
  return <fieldset className="text-size-control" aria-describedby="text-size-help">
    <legend>Text size</legend>
    <div className="text-size-segments">{Object.entries(textSizes).map(([size,option],index)=><label className="text-size-segment" key={size}>
      <input type="radio" name={id} value={size} checked={value===size} onChange={()=>onChange(size)} aria-label={option.label}/>
      <span style={{fontSize:`${.75+index*.25}em`}} aria-hidden="true">A</span>
    </label>)}</div>
  </fieldset>
}

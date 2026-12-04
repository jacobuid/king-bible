export function focusPassageSelection(grid,{focus=true}={}){
  if(!grid)return
  const selected=grid.querySelector('[aria-pressed="true"]')||grid.querySelector('button')
  if(!selected)return
  const item=selected.getBoundingClientRect(),area=grid.getBoundingClientRect()
  const centered=grid.scrollTop+item.top-area.top-(grid.clientHeight-item.height)/2
  grid.scrollTop=Math.max(0,Math.min(grid.scrollHeight-grid.clientHeight,centered))
  if(focus)selected.focus({preventScroll:true})
}

export function focusPassageSelection(grid,{focus=true}={}){
  if(!grid)return
  const selected=grid.querySelector('[aria-pressed="true"]')||grid.querySelector('button')
  if(!selected)return
  if(grid.style){
    // Scroll space at both ends lets even the first/last row sit in the center.
    const viewport=grid.clientHeight
    grid.style.height=`${viewport}px`
    grid.style.paddingBlock=`${Math.max(4,(viewport-selected.getBoundingClientRect().height)/2)}px`
  }
  const item=selected.getBoundingClientRect(),area=grid.getBoundingClientRect()
  const centered=grid.scrollTop+item.top-area.top-(grid.clientHeight-item.height)/2
  grid.scrollTop=Math.max(0,Math.min(grid.scrollHeight-grid.clientHeight,centered))
  if(focus)selected.focus({preventScroll:true})
}

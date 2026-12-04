import {useLayoutEffect} from 'react'

export function useBottomNavHeight(ref){
  useLayoutEffect(()=>{
    const menu=ref.current,app=menu?.closest('.app')
    if(!menu||!app)return
    const measure=()=>app.style.setProperty('--mobile-nav-height',`${Math.ceil(menu.getBoundingClientRect().height)}px`)
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(menu)
    return()=>{observer.disconnect();app.style.removeProperty('--mobile-nav-height')}
  },[ref])
}

import {useEffect,useState} from 'react'
import {Tabs} from 'radix-ui'
import {Palette,Type,CalendarDays} from 'lucide-react'

export function SettingsPanels({appearance,text,plan}) {
  const [vertical,setVertical]=useState(()=>window.matchMedia('(min-width:768px)').matches)
  useEffect(()=>{
    const query=window.matchMedia('(min-width:768px)')
    const update=()=>setVertical(query.matches)
    query.addEventListener('change',update)
    return()=>query.removeEventListener('change',update)
  },[])
  return <Tabs.Root defaultValue="appearance" orientation={vertical?'vertical':'horizontal'} className="settings-panels">
    <Tabs.List className="settings-section-tabs" aria-label="Settings sections">
      <Tabs.Trigger value="appearance"><Palette size={20}/><span>Appearance</span></Tabs.Trigger>
      <Tabs.Trigger value="text"><Type size={20}/><span>Text size</span></Tabs.Trigger>
      <Tabs.Trigger value="plan"><CalendarDays size={20}/><span>Reading plan</span></Tabs.Trigger>
    </Tabs.List>
    <div className="settings-panel-content">
      <Tabs.Content value="appearance">{appearance}</Tabs.Content>
      <Tabs.Content value="text">{text}</Tabs.Content>
      <Tabs.Content value="plan">{plan}</Tabs.Content>
    </div>
  </Tabs.Root>
}

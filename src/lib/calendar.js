const dayMs=86400000
export const dateNumber = date => Date.parse(`${date}T00:00:00Z`)/dayMs
export const addDays = (date,days) => new Date((dateNumber(date)+days)*dayMs).toISOString().slice(0,10)
export const planDay = (date,startDate) => dateNumber(date)-dateNumber(startDate)+1
export const dateForDay = (day,startDate) => addDays(startDate,day-1)
export function planPace(date,startDate,totalDays,completedDays){
  const expected=Math.max(0,Math.min(totalDays,planDay(date,startDate)))
  const difference=completedDays-expected
  return difference===0?'On track':`${Math.abs(difference)} ${Math.abs(difference)===1?'day':'days'} ${difference>0?'ahead':'behind'}`
}
export function daysForDate(date,startDate,totalDays=365,count=7){
  if(count===7)return weekForDate(date,startDate,totalDays)
  const selected=Math.max(1,Math.min(totalDays,planDay(date,startDate)))
  const first=Math.min(Math.floor((selected-1)/count)*count+1,Math.max(1,totalDays-count+1))
  return Array.from({length:Math.min(count,totalDays)},(_,index)=>({date:dateForDay(first+index,startDate),day:first+index,inPlan:true}))
}
export function weekForDate(date,startDate,totalDays=365) {
  const weekday=new Date(`${date}T00:00:00Z`).getUTCDay()
  const monday=addDays(date,-((weekday+6)%7))
  return Array.from({length:7},(_,index)=>{
    const value=addDays(monday,index),day=planDay(value,startDate)
    return {date:value,day,inPlan:day>=1&&day<=totalDays}
  })
}

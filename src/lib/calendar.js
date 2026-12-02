const dayMs=86400000
export const dateNumber = date => Date.parse(`${date}T00:00:00Z`)/dayMs
export const addDays = (date,days) => new Date((dateNumber(date)+days)*dayMs).toISOString().slice(0,10)
export const planDay = (date,startDate) => dateNumber(date)-dateNumber(startDate)+1
export const dateForDay = (day,startDate) => addDays(startDate,day-1)
export function weekForDate(date,startDate,totalDays=365) {
  const weekday=new Date(`${date}T00:00:00Z`).getUTCDay()
  const monday=addDays(date,-((weekday+6)%7))
  return Array.from({length:7},(_,index)=>{
    const value=addDays(monday,index),day=planDay(value,startDate)
    return {date:value,day,inPlan:day>=1&&day<=totalDays}
  })
}

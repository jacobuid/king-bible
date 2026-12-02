const datePattern=/^\d{4}-\d{2}-\d{2}$/
export function validAwards(awards){
  return awards===undefined||(Array.isArray(awards)&&awards.length<=100&&awards.every(award=>
    award&&[1,2,3].includes(award.years)&&Number.isInteger(award.year)&&award.year>=1900&&award.year<=9999&&
    typeof award.completedOn==='string'&&datePattern.test(award.completedOn)&&!Number.isNaN(Date.parse(award.completedOn))&&Number(award.completedOn.slice(0,4))===award.year
  )&&new Set(awards.map(award=>`${award.year}:${award.years}`)).size===awards.length)
}
export function awardRange(year,years){return years===1?`${year}`:`${year-years+1}\u2013${year}`}
export function recordCompletion(data,completedOn){
  const years=data.planYears||1,year=Number(completedOn.slice(0,4))
  const awards=data.awards||[]
  if(data.completed.length!==365*years||awards.some(award=>award.year===year&&award.years===years))return data
  return {...data,awards:[...awards,{year,years,completedOn}].slice(-100)}
}

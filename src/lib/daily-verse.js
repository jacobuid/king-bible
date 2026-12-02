import {dateNumber} from './calendar.js'

// KJV verses rotate by calendar date, consistently for everyone that day.
const verses=[
  ['Thy word is a lamp unto my feet, and a light unto my path.','Psalm 119:105'],
  ['The LORD is my shepherd; I shall not want.','Psalm 23:1'],
  ['I can do all things through Christ which strengtheneth me.','Philippians 4:13'],
  ['Trust in the LORD with all thine heart; and lean not unto thine own understanding.','Proverbs 3:5'],
  ['Let all your things be done with charity.','1 Corinthians 16:14'],
  ['Be still, and know that I am God.','Psalm 46:10'],
  ['This is the day which the LORD hath made; we will rejoice and be glad in it.','Psalm 118:24'],
  ['We love him, because he first loved us.','1 John 4:19'],
  ['For we walk by faith, not by sight.','2 Corinthians 5:7'],
  ['Jesus Christ the same yesterday, and to day, and for ever.','Hebrews 13:8'],
  ['The LORD shall fight for you, and ye shall hold your peace.','Exodus 14:14'],
  ['Rejoice evermore.','1 Thessalonians 5:16'],
  ['Pray without ceasing.','1 Thessalonians 5:17'],
  ['Casting all your care upon him; for he careth for you.','1 Peter 5:7'],
]
export function dailyVerse(date){const [text,reference]=verses[((dateNumber(date)%verses.length)+verses.length)%verses.length];return {text,reference}}

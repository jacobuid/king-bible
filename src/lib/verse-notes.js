export function createVerseNote({book,chapter,number},verses){
  const verse=verses.find(verse=>Number(verse.number)===Number(number))
  if(!verse?.text)throw Error('Omitted wording is unavailable')
  const passages=[{number:Number(number),text:verse.text}]
  if(book==='John'&&Number(chapter)===5&&Number(number)===4){
    const preceding=verses.find(verse=>Number(verse.number)===3)?.text||''
    const ending=preceding.match(/waiting for the moving of the water\.$/i)?.[0]
    if(ending){
      passages.unshift({number:3,text:`…${ending}`})
      return {summary:'Some manuscripts add an expanded ending to verse 3 and all of verse 4:',passages}
    }
  }
  return {summary:`Some manuscripts include verse ${number}:`,passages}
}

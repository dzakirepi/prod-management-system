iconCategory = {
  image: 'fas fa-image',
  video: 'fas fa-video',
  audio: 'fas fa-music',
}

const monthNamesFull        = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      monthNames            = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      dayNamesFull          = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      dayNames              = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      dayNamesFullStartMon  = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      dayNamesStartMon      = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function returnSelectedDateConvert(date, format){
  if(date == "0000-00-00") return "-"
  selectedDate = new Date(date)
  if(format == "ym") return selectedDate.getFullYear() + '-' + padZero(selectedDate.getMonth()+1, 2)
  if(format == "ymd") return selectedDate.getFullYear() + '-' + padZero(selectedDate.getMonth()+1, 2) + '-' + padZero(selectedDate.getDate(), 2)
  if(format == "time") return padZero(selectedDate.getHours(), 2) + ':' + padZero(selectedDate.getMinutes(), 2) + ':' + padZero(selectedDate.getSeconds(), 2)
  if(format == "hi") return padZero(selectedDate.getHours(), 2) + ':' + padZero(selectedDate.getMinutes(), 2)
  if(format == "ymdhis") return selectedDate.getFullYear() + '-' + padZero(selectedDate.getMonth()+1, 2) + '-' + padZero(selectedDate.getDate(), 2) + ' ' + padZero(selectedDate.getHours(), 2) + ':' + padZero(selectedDate.getMinutes(), 2) + ':' + padZero(selectedDate.getSeconds(), 2)
  if(format == "ymText") return monthNamesFull[selectedDate.getMonth()] + ' ' + selectedDate.getFullYear()
  if(format == "ymdText") return dayNamesFull[selectedDate.getDay()] + ', ' + padZero(selectedDate.getDate(), 2) + ' ' + monthNamesFull[selectedDate.getMonth()] + ' ' + selectedDate.getFullYear()
  if(format == "ymdhisText") return dayNamesFull[selectedDate.getDay()] + ', ' + padZero(selectedDate.getDate(), 2) + ' ' + monthNamesFull[selectedDate.getMonth()] + ' ' + selectedDate.getFullYear() + ' ' + padZero(selectedDate.getHours(), 2) + ':' + padZero(selectedDate.getMinutes(), 2) + ':' + padZero(selectedDate.getSeconds(), 2)
  if(format == "ymdhisTextShort") return dayNames[selectedDate.getDay()] + ', ' + padZero(selectedDate.getDate(), 2) + ' ' + monthNames[selectedDate.getMonth()] + ' ' + selectedDate.getFullYear() + ' ' + padZero(selectedDate.getHours(), 2) + ':' + padZero(selectedDate.getMinutes(), 2) + ':' + padZero(selectedDate.getSeconds(), 2)
}

// CUSTOM PAD ZERO INTO STRING OR INT --it
function padZero(n, pad) {
  nLength = n.toString().length
  if(nLength < pad) for(padIncrment = 0; padIncrment < pad-nLength; padIncrment++) n = "0" + n
  return n
}

// SET FIRST LETTER INTO UPPERCASE --ir
function firstUppercase(string) {
  if(typeof string != 'string')  return string
  return string.charAt(0).toUpperCase() + string.slice(1)
}

// CONVERT STRING INTO TITLE CASE --ir
function setTitleCase(string) {
  titleCase = ''
  for (const word of string.split(" ")) { titleCase += `${firstUppercase(word.toLowerCase())} ` }
  return titleCase
}

// FUNCTION TO REMOVE ALL CLASS ACTIVE AND SET ACTIVE ON SELECTED CLASS --ir
function setAndremoveClassActive(el, className, parent, setParent, justRemove, classsName) {
  if(!classsName) classsName = 'active'
  elClassLists = el.closest(parent).querySelectorAll(className)
  if(setParent) elClassLists = el.closest(parent).parentElement.querySelectorAll(parent)
  elClassLists.forEach((elClass) => { elClass.classList.remove(classsName) })
  if(justRemove) return false
  if(!setParent) el.classList.add(classsName)
  else el.closest(parent).classList.add(classsName)
}

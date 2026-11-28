kursLayout = document.querySelector('#kurs-layout-section')

// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

setTables = ['table-kurs']
for(table of setTables) {
  setBasicDatatable(
    tablesColumn[table],
    table,
    true,
    false,
    false,
    false,
    false
  )
}
// ADD CONTENT MODAL --ir
modals = ["#modal-update-kurs"]
fillModalContent(modals)
modalKurs = document.querySelector(modals[0])

// SET AREA LISTS --ir
tableKurs = document.querySelector('#table-kurs')
gridKurs = document.querySelector('#grid-kurs')
tableKursHead = tableKurs.querySelector('thead')
tableKursBody = tableKurs.querySelector('tbody')

setKurs(true)
setZoomContent()

// SET COUNTRY LISTS AS AN OPTION ON FORM CUSTOMER --ir
for (const key in countryLists) {
  document.querySelector('#kurs-opt-field').innerHTML += `<option value="${key}">(${countryLists[key].country_curr_symbol}) ${countryLists[key].country_name} - ${countryLists[key]['country_curr_name']}</option>`
}

// CHANGE LAYOUT GRID OR TABLE ON CUSTOMER LISTS --ir
document.querySelectorAll('.layout-kurs').forEach(layout => {
  layout.onclick = function() {
    setAndremoveClassActive(this, '.layout-kurs', '#table-kurs-crud')
    kursLayout.classList.remove('grid')
    if(this.value == "grid") kursLayout.classList.add('grid')
  }
})
document.querySelector('#layout-kurs-grid').click()

function setKurs(initiate) {
  const newestCurs = {}
  loadData('loadKurs').then(function(newData) {
    kursLists = newData.data
  }).then(() => {
    openLoader()
    tableKursBody.innerHTML = ``
    gridKurs.innerHTML = ``
    $('#table-kurs').DataTable().clear().destroy()
  }).then(() => {
    for (key in kursLists) {
      tableKursBody.innerHTML += `<tr data-kurs="${kursLists[key].kurs_id}"></tr>`
      tableKursBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-kurs"])
      for (keyValue in kursLists[key]) {
        value = kursLists[key][keyValue]
        text = firstUppercase(value)
        if(keyValue.includes('after') || keyValue.includes('before')) text = thousandFormat(value, true)
        tableKursBody.querySelector('tr:last-child .col-'+ keyValue).setAttribute('data-' + keyValue, value)
        tableKursBody.querySelector('tr:last-child .col-'+ keyValue).innerHTML += text 
      }

      // SET NEWEST CURS EXCHANGE RATE --ir
      for (const key in kursLists) {
        const entry = kursLists[key];
        const currency = entry.kurs;
    
        if (!newestCurs[currency] || new Date(entry.kurs_update) > new Date(newestCurs[currency].kurs_update)) {
          newestCurs[currency] = kursLists[key]
        }
      }
    }

    for (key in newestCurs) {
      gridKurs.innerHTML += `
        <button class="kurs-box">
          <i class="box-icon fa fa-building"></i>
          <span class="box-kurs-name"> (${newestCurs[key]['country_curr_symbol']}) ${newestCurs[key]['country_curr_name']}</span>
          <div class="kurs-info">
            <span class="box-kurs-type"> Exchange Rate Before : ${thousandFormat(newestCurs[key]['kurs_before'], true)}</span>
            <span class="box-kurs-type"> Exchange Rate After : ${thousandFormat(newestCurs[key]['kurs_after'], true)}</span>
            <span class="box-kurs-type"> Update Time : ${returnSelectedDateConvert(newestCurs[key]['kurs_update'], 'ymdhisText')}</span>
            <span class="box-country-name"> Update By : ${firstUppercase(newestCurs[key]['kurs_update_by'])}</span>
          </div>
        </button>
      ` 
    }
  }).then(() => {
    closeLoader()
    hideColumns(tableKurs, ['id', 'country_curr'])
    disabledDownload = false
    if(!checkPrivileged('print', 'mst_kurs', true)) disabledDownload = true 
    setBasicDataTablePlugin($('#table-kurs'), true, 100, disabledDownload)
    if(initiate) setTriggerKurs(newestCurs)
  })
}

// FUNCTION TO SET TRIGGER KURS --ir
function setTriggerKurs(newestCurs) {
  // COUNTRY CURRENCY --ir
  document.querySelector('#kurs-opt-field').onchange = function(params) {
    countryValue = this.value
    currValue = countryLists[countryValue]['country_curr']
    exchangeCurAfter = 0
    if(newestCurs[countryValue]) exchangeCurAfter = `${newestCurs[countryValue]['kurs_after']}`
    document.querySelector('#kurs-before-field').value = `${thousandFormat(exchangeCurAfter, true)}`
    document.querySelector('#kurs-before-value').value = exchangeCurAfter
  }
}

// DELETE AREA ID --ir
function deleteKurs() {
  if(!checkPrivileged('delete', 'mst_kurs')) return false

  selectedRow = document.querySelector('#table-kurs tr.selected')
  if(!selectedRow){
    Swal.fire(
      'Hold on!',
      'Please select kurs first!',
      'info',
    )
    return false
  }
  
  id =  selectedRow.querySelector('.col-kurs_id').getAttribute('data-kurs_id')
  kursName =  selectedRow.querySelector('.col-kurs_name').getAttribute('data-kurs_name')
  kursType =  selectedRow.querySelector('.col-kurs_type').getAttribute('data-kurs_type')
  kursAlias =  selectedRow.querySelector('.col-kurs_alias').getAttribute('data-kurs_alias')
  countryCode =  selectedRow.querySelector('.col-country_name').getAttribute('data-country_name')
  addressName =  selectedRow.querySelector('.col-address_name').getAttribute('data-address_name')
  numberPhone =  selectedRow.querySelector('.col-number_phone').getAttribute('data-number_phone')
  email =  selectedRow.querySelector('.col-email').getAttribute('data-email')
  fax =  selectedRow.querySelector('.col-fax').getAttribute('data-fax')
  infoSwal = `<span>Kurs ID : <b> ${id} </b></span><br> `
  infoSwal += `<span>Kurs Name : <b> ${kursName} </b></span><br> `
  infoSwal += `<span>Kurs Alias : <b> ${kursAlias} </b></span><br> `
  infoSwal += `<span>Kurs Type : <b> ${firstUppercase(kursType)} </b></span><br> `
  infoSwal += `<span>Kurs Country : <b> ${countryCode} </b></span>`
  infoSwal += `<span>Address Name : <b> ${addressName} </b></span>`
  infoSwal += `<span>Number Phone : <b> ${numberPhone} </b></span>`
  infoSwal += `<span>Email : <b> ${email} </b></span>`
  infoSwal += `<span>Fax : <b> ${fax} </b></span>`
  
  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to delete this kurs?  <br><br>` + infoSwal,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: "Yes!",
    confirmButtonText: '<i class="fas fa-power-off"></i> Yes, delete this!',
    confirmButtonAriaLabel: 'Delete!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      $.ajax({
        url: 'deleteKurs',
        type: 'POST',
        dataType: "JSON",
        data: {
          id: id,
          kursName: kursName,
        }, beforeSend: function (){
          openLoader()
        }, success: function (data){
          if(data == "success"){
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully delete this kurs! <br><br>` + infoSwal
            })
          }else{
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to delete this kurs! <br><br>` + infoSwal
            })
          }
        }, complete: function (){
          setKurs('')
          closeLoader()
        }
      })
    }else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to delete this kurs! <br><br>` + infoSwal
      })
    }
  })
} 

// TRIGGER MODAL AREA ID --ir
function updateKursModal(value) {
  if(!checkPrivileged('update', 'mst_kurs')) return false

  selectedRow = document.querySelector('#table-kurs tr.selected')
  if(!selectedRow && value == "update"){
    Swal.fire(
      'Hold on!',
      'Please select kurs first!',
      'info',
    )
    return false
  }
  
  document.querySelector('#kurs-opt-field').value = ``
  document.querySelector('#kurs-before-field').value = ``
  document.querySelector('#kurs-after-field').value = ``

  openModal(modals[0])
} 

// UPDATE FUNCTION TO ADD OR UPDATE AREA --ir
function updateKurs(act) {
  if(!checkPrivileged('update', 'mst_kurs')) return false

  kursSelectedText =  getSelectedOptionText(document.querySelector("#kurs-opt-field"))
  kursSelected =  document.querySelector("#kurs-opt-field").value
  kursBefore =  document.querySelector("#kurs-before-value").value
  kursAfter =  document.querySelector("#kurs-after-field").value
  kursUpdateBy =  userInfo['Username']

  let isAllInputed = checkFieldAreInputedOnGroup('#kurs-update-info', [])
  if (!isAllInputed) {
    Swal.fire(
      'Hold on!',
      'Please input kurs and rate first!',
      'warning',
    )
    return false
  }

  infoSwal = `<span>Currency : <b> ${kursSelectedText} </b></span><br> `
  infoSwal += `<span>Exchange Rate Before : <b> ${kursBefore} </b></span><br> `
  infoSwal += `<span>Exchange Rate After : <b> ${(thousandFormat(kursAfter, true))} </b></span><br> `

  iconSwal = `<i class="fa fa-plus"></i>`
  if(act == "update") iconSwal = `<i class="fas fa-pencil-alt"></i>`
  
  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to `+ act +` this kurs? <br><br>` + infoSwal,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: "Yes!",
    confirmButtonText: `${iconSwal} Yes, ${act} this!`,
    confirmButtonAriaLabel: 'Update!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      $.ajax({
        url: 'updateKurs',
        type: 'POST',
        dataType: "JSON",
        data: {
          kurs_text: kursSelectedText, 
          kurs: kursSelected, 
          kurs_before: kursBefore, 
          kurs_after: kursAfter,  
          kurs_update_by: kursUpdateBy,  
        }, 
        beforeSend: function (){
          openLoader()
        }, success: function (data){
          if(data == "success"){
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully ${act} this currency exchange rate! <br><br>` + infoSwal
            })
          }else{
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to ${act} this currency exchange rate! <br><br>` + infoSwal
            })
          }
        }, complete: function (){
          closeLoader()
          closeModal()
          setKurs()
        }
      })
    }else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this currency exchange rate! <br><br>` + infoSwal
      })
    }
  })
}
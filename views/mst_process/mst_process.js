processLayout = document.querySelector('#process-layout-section')

// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

setTables = ['table-process']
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
modals = ["#modal-update-process"]
fillModalContent(modals)
modalProcess = document.querySelector(modals[0])

setProcess('')
setZoomContent()

// CHANGE LAYOUT GRID OR TABLE ON CUSTOMER LISTS --ir
document.querySelectorAll('.layout-process').forEach(layout => {
  layout.onclick = function() {
    setAndremoveClassActive(this, '.layout-process', '#table-process-crud')
    processLayout.classList.remove('grid')
    if(this.value == "grid") processLayout.classList.add('grid')
  }
})
document.querySelector('#layout-process-grid').click()

// SET AREA LISTS --ir
tableProcess = document.querySelector('#table-process')
gridProcess = document.querySelector('#grid-process')
tableProcessHead = tableProcess.querySelector('thead')
tableProcessBody = tableProcess.querySelector('tbody')

function setProcess() {
  loadData('loadProcess').then(function(newData) {
    processLists = newData.data
    gridProcess.innerHTML = ``
  }).then(() => {
    openLoader()
    tableProcessBody.innerHTML = ``
    $('#table-process').DataTable().clear().destroy()
  }).then(() => {
    for (key in processLists) {
      tableProcessBody.innerHTML += `<tr data-process="${processLists[key].process_id}"></tr>`
      tableProcessBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-process"])
      gridProcess.innerHTML += `
        <button class="process-box">
          <span><i class="fa fa-cogs"></i> <b>( ${processLists[key]['process_id']} )</b> ${processLists[key]['process_alias']}</span>
        </button>
      `
      for (keyValue in processLists[key]) {
        value = processLists[key][keyValue]
        text = value
        tableProcessBody.querySelector('tr:last-child .col-'+ keyValue).setAttribute('data-' + keyValue, value)
        tableProcessBody.querySelector('tr:last-child .col-'+ keyValue).innerHTML += text 
      }
    }
  }).then(() => {
    closeLoader()
    hideColumns(tableProcess, ['no'])
    disabledDownload = false
    if(!checkPrivileged('print', 'mst_process', true)) disabledDownload = true 
    setBasicDataTablePlugin($('#table-process'), true, 100, disabledDownload)
  })
}

// DELETE AREA ID --ir
function deleteProcess() {
  if(!checkPrivileged('delete', 'mst_process')) return false

  selectedRow = document.querySelector('#table-process tr.selected')
  if(!selectedRow){
    Swal.fire(
      'Hold on!',
      'Please select process first!',
      'info',
    )
    return false
  }
  
  id =  selectedRow.querySelector('.col-process_id').getAttribute('data-process_id')
  processName =  selectedRow.querySelector('.col-process_name').getAttribute('data-process_name')
  processAlias =  selectedRow.querySelector('.col-process_alias').getAttribute('data-process_alias')
  infoSwal = `<span>Process ID : <b> ${id} </b></span><br> `
  infoSwal += `<span>Process Name : <b> ${processName} </b></span><br> `
  infoSwal += `<span>Process Alias : <b> ${processAlias} </b></span>`
  
  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to delete this process?  <br><br>` + infoSwal,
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
        url: 'deleteProcess',
        type: 'POST',
        dataType: "JSON",
        data: {
          id: id,
          processName: processName,
          processAlias: processAlias,
        }, beforeSend: function (){
          openLoader()
        }, success: function (data){
          if(data == "success"){
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully delete this process! <br><br>` + infoSwal
            })
          }else{
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to delete this process! <br><br>` + infoSwal
            })
          }
        }, complete: function (){
          setProcess('')
          closeLoader()
        }
      })
    }else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to delete this process! <br><br>` + infoSwal
      })
    }
  })
} 

// TRIGGER MODAL AREA ID --ir
function updateProcessModal(value) {
  if(!checkPrivileged('update', 'mst_process')) return false

  selectedRow = document.querySelector('#table-process tr.selected')
  if(!selectedRow && value == "update"){
    Swal.fire(
      'Hold on!',
      'Please select process first!',
      'info',
    )
    return false
  }
  
  document.querySelector('#update-process-act').style.display = `none`
  document.querySelector('#add-process-act').style.display = `block`
  document.querySelector('#process-id-field').removeAttribute('disabled')
  document.querySelector('#process-update-info h2').innerHTML = `${firstUppercase(value)} Process`
  document.querySelector('#process-id-field').value = ``
  document.querySelector('#process-name-field').value = ``
  document.querySelector('#process-alias-field').value = ``
  
  if(value == "update"){
    processId =  selectedRow.querySelector('.col-process_id').getAttribute('data-process_id')
    processName =  selectedRow.querySelector('.col-process_name').getAttribute('data-process_name')
    processAlias =  selectedRow.querySelector('.col-process_alias').getAttribute('data-process_alias')
    document.querySelector('#update-process-act').style.display = `block`
    document.querySelector('#add-process-act').style.display = `none`
    document.querySelector('#process-id-field').setAttribute('disabled', true)

    document.querySelector('#process-id-field').value = `${processId}`
    document.querySelector('#process-name-field').value = `${processName}`
    document.querySelector('#process-alias-field').value = `${processAlias}`
  }
  openModal(modals[0])
} 

// UPDATE FUNCTION TO ADD OR UPDATE AREA --ir
function updateProcess(act) {
  if(!checkPrivileged('update', 'mst_process')) return false

  processId =  document.querySelector("#process-id-field").value
  processName =  document.querySelector("#process-name-field").value
  processAlias =  document.querySelector("#process-alias-field").value

  if(!processId || !processName || !processAlias){
    Swal.fire(
      'Hold on!',
      'Please input all field!',
      'warning',
    )
    return false
  }

  infoSwal = `<span>Process Id : <b> ${processId} </b></span><br> `
  infoSwal += `<span>Process Name : <b> ${processName} </b></span><br> `
  infoSwal += `<span>Process Alias : <b> ${processAlias} </b></span>`

  iconSwal = `<i class="fa fa-plus"></i>`
  if(act == "update") iconSwal = `<i class="fas fa-pencil-alt"></i>`
  
  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to `+ act +` this process? <br><br>` + infoSwal,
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
        url: 'updateProcess',
        type: 'POST',
        dataType: "JSON",
        data: {
          process_id: processId, 
          process_name: processName, 
          process_alias: processAlias, 
          act: act, 
        }, 
        beforeSend: function (){
          openLoader()
        }, success: function (data){
          if(data == "success"){
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully ${act} this process! <br><br>` + infoSwal
            })
          }else{
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to ${act} this process! <br><br>` + infoSwal
            })
          }
        }, complete: function (){
          closeLoader()
          closeModal()
          setProcess()
        }
      })
    }else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this process! <br><br>` + infoSwal
      })
    }
  })
}
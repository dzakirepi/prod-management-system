$(document).ready(function () {
  $("#header-modal-print-preview").on("click", function () {
    $('#modal-print-preview').removeClass('show')
    $('#print-preview-box').empty()
  });
});

// TRIGGER CLICK ON SALES ORDER --ir
document.querySelector('#sales-order-link').onclick = function () {
  document.querySelector('#menu-sales_order').onclick()
}

// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

modals = ["#modal-print-preview", "#modal-adm-doc", "#modal-update-po-quo"]
modalAdmAdd = document.querySelector('#modal-adm-doc')
modalPoQuo = document.querySelector('#modal-update-po-quo')
admOptList = document.querySelector('#add-adm-doc-opts')
admOptText = document.querySelector('#modal-adm-do-text')
admDetailCompany = document.querySelector('#adm-company-section')
admPreviewSection = document.querySelector('#adm-preview-section')
modalAdmAdd = document.querySelector('#modal-adm-doc')
admOptList.innerHTML += `<button class="adm-doc-opt button-set quotation" value="quotation">Quotation</button>`

fillModalContent(modals)
setTables = ['table-quotation', 'table-quotation-detail']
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

for (const key in newestKursList) {
  document.querySelector('#adm-company-kurs').innerHTML += `
    <option value="${key}">
      (${newestKursList[key].country_curr_symbol}) 
      ${newestKursList[key].country_name} - ${newestKursList[key]['country_curr_name']}
      || ${newestKursList[key].country_curr_symbol} 1 = ${thousandFormat(newestKursList[key]['kurs_after'], true)}
    </option>
  `
}

// SET DETAIL FOR ITS OWN COMPANY --ir
cpiDetail = customerLists['99999'] 
document.querySelectorAll('.adm-doit-address').forEach(element => { element.innerHTML = `${cpiDetail.customer_address}` })
document.querySelectorAll('.adm-doit-npwp').forEach(element => { element.innerHTML = `NPWP : ${cpiDetail.customer_npwp}` })
document.querySelectorAll('.adm-doit-npwp16').forEach(element => { element.innerHTML = `NPWP 16 : ${cpiDetail.customer_npwp16}` })
document.querySelectorAll('.adm-doit-website').forEach(element => { element.innerHTML = `${cpiDetail.customer_website}` })
productListQuoObj = []

// TRIGGER FOR SHOW AND HIDE HEADER AND PRODUCT LISTS --ir
document.querySelectorAll('.adm-header-section .adm-header-button').forEach(element => {
  element.onclick = function () {
    document.querySelectorAll('.adm-header-section').forEach(element => { element.classList.remove('active')})
    document.querySelectorAll('.adm-header-section').forEach(element => { element.classList.add('hide')})
    element.closest('.adm-header-section').classList.add('active')
    element.closest('.adm-header-section').classList.remove('hide')
  }  
})

// OPEN MODAL QUOTATION --ir
function openAddDocAdm(act, quo_id) {
  openModal(modals[1])
  document.querySelector('.adm-header-section[data-adm="quotation"] .adm-header-button').onclick()
  document.querySelector('#adm-company').onchange()
  modalAdmAdd.setAttribute('data-act', act)
  modalAdmAdd.querySelectorAll('input, select, textarea').forEach(element => {
    element.value = ''
  })
  modalAdmAdd.querySelector('#set-adm-doc-button').setAttribute('onclick', "updateQuotation('add')")
  modalAdmAdd.querySelector('#set-adm-doc-button').innerHTML = `<i class="fa fa-upload"></i> Add Quotation`
  if(act == "revision"){
    modalAdmAdd.querySelector('#set-adm-doc-button').innerHTML = `<i class="fa fa-upload"></i> Revision`
    modalAdmAdd.querySelector('#set-adm-doc-button').setAttribute('onclick', `updateQuotation('${act}', '${quo_id}')`)
  }
  productListQuoSection.innerHTML = ``
  productListPreview.innerHTML = ``
  productListQuoObj = []
}

admTypeSelected = ''
admOptList.querySelectorAll('button').forEach(element => {
  element.onclick = function() {
    setAndremoveClassActive(element, '.adm-doc-opt', '#add-adm-doc-opts')
    admTypeSelected = this.value
    
    admOptText.innerHTML = `${this.innerHTML} Document: `
    previewClone = document.querySelector(`#form-adm-${this.value}`)
    admPreviewClone = previewClone.cloneNode(true)
    admPreviewClone.setAttribute(`id`, `form-preview-adm-${this.value}`)
    admPreviewSection.innerHTML = admPreviewClone.outerHTML
    admFieldLists.setAttribute('data-adm', admTypeSelected)
  }
})
admOptList.querySelector('button:first-of-type').click()

placeholderFieldForm = {
  "adm-quo-date-text" : "Set Quotation Date",
  "adm-quo-no-text" : "Input Quotation No",
  "adm-quo-due-text" : "Set Quotation Due Date",
  "adm-quo-rev-text" : "Input Quotation Revision",
  "adm-title-product-quo-text" : "Input Title Quotation",
  "adm-up-quo-text" : "Input Someone",
  "adm-cc-quo-text" : "Input Someone",
  "adm-email-quo-text" : "Input Email",
  "adm-delivery-quo-text" : "Input Delivery Note",
  "adm-ppn-text" : "Input PPN",
  "adm-pph-text" : "Input PPH",
  "adm-discount-quo-text" : "Input Discount",
  "adm-note-quo-text" : "Input S&K",
  "adm-approve-quo-text" : "Input Name",
  "adm-approve-pos-quo-text" : "Input Position",
  "adm-check-quo-text" : "Input Name",
  "adm-check-pos-quo-text" : "Input Position",
  "adm-made-quo-text" : "Input Name",
  "adm-made-pos-quo-text" : "Input Position",
}

modalAdmAdd.querySelectorAll('.trigger-field').forEach(element => {
  var handlerTriggerField = function(el, event) {

    idEl = el.getAttribute('id')
    fieldName = `${idEl}-text`
    valueField = el.value
    triggerField = modalAdmAdd.querySelector(`#form-preview-adm-${admTypeSelected} .${fieldName}`)

    if(fieldName.includes('ppn')) valueField = `PPN(${valueField})%`
    if(fieldName.includes('pph')) valueField = `PPH(${valueField})%`
    if(fieldName.includes('discount')) valueField = `Discount(${valueField})%`
    if(fieldName.includes('date') || fieldName.includes('due')) valueField = returnSelectedDateConvert(valueField ,'ymdText').split(", ")[1]
    
    // CALCULATE DATE BETWEEN QUOTATION DATA AND QUOTATION DUE DATE --ir
    if(fieldName.includes('quo-date') || fieldName.includes('quo-due')){
      quoDateVal = document.querySelector('#adm-quo-date').value
      quoDueVal = document.querySelector('#adm-quo-due').value
      console.log("check", quoDateVal, quoDueVal)
      if(quoDateVal && quoDueVal){
        offerDaysText      = getYearMonthDayFromDays(parseInt(convertTimeToDate(quoDateVal, quoDueVal, "days")), true)
        document.querySelector('#adm-preview-section .offer-valid-quotation').innerHTML = offerDaysText
      }
    }
    
    // CALCULATE ALL SUB TOTAL AMOUNT, PPN, PPH AND TOTAL AMOUNT --ir
    if(fieldName.includes('ppn') || fieldName.includes('pph') || fieldName.includes('discount')) {
      kursValue = document.querySelector('#adm-company-kurs').value
      kursSymbol = ``
      if(kursValue != "ID"){
        kursSymbol = newestKursList[kursValue]['country_curr_symbol'] 
      } 
      triggerField.setAttribute('data-value', el.value) 
      calcTotalProdQuo(kursValue, kursSymbol)
    }
    triggerField.innerHTML = valueField
    triggerField.classList.remove('nothing')
    if(!el.value){
      triggerField.classList.add('nothing')
      triggerField.innerHTML = placeholderFieldForm[fieldName]
    }
  }

  element.onchange = function() { handlerTriggerField(this, 'onchange') }
  element.onkeyup = function() { handlerTriggerField(this, 'onkeyup') }
})

document.querySelector('#adm-company').innerHTML = `<option value="">Select customer first</option>`
for (const key in customerLists) {
  obj = customerLists[key]
  document.querySelector('#adm-company').innerHTML += `<option value="${obj['customer_id']}">${obj['customer_name']}</option>`
}

// SET DETAIL ON SELECTED COMPANY --ir
document.querySelector('#adm-company').onchange = function() {
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).classList.remove('nothing')
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).classList.remove('nothing')
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).classList.remove('nothing')
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).classList.remove('nothing')
  if(!this.value){
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).classList.add('nothing')
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).classList.add('nothing')
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).classList.add('nothing')
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).classList.add('nothing')
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).innerHTML = `Company Name`
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).innerHTML = `Company Address`
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).innerHTML = `Company Telp`
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).innerHTML = `Company Fax`
    return
  }

  customerId = this.value
  const customerDetail = customerLists[customerId] 
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).innerHTML = `${customerDetail.customer_name}`
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).innerHTML = `${customerDetail.customer_address}`
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).innerHTML = `${customerDetail.customer_telp}`
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).innerHTML = `${customerDetail.customer_telp}`
}

// SET AREA LISTS --ir
tableQuotation = document.querySelector('#table-quotation')
tableQuotationHead = tableQuotation.querySelector('thead')
tableQuotationBody = tableQuotation.querySelector('tbody')

// FILTER BY STATUS ORDER --ir
document.querySelector('#set-period-quotation').onclick = function() { setQuotation() }
startPeriodEl = document.querySelector('#start-date-quotation')
endPeriodEl = document.querySelector('#end-date-quotation')
startPeriodEl.value = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 1), 'ymd')
endPeriodEl.value = returnSelectedDateConvert(new Date(), 'ymd')
document.querySelector('#set-period-quotation').click()

// FUNCTION TO SET SALES --ir
function setQuotation() {
  statOrder = document.querySelectorAll('.status-opt-quotation.active').length > 0 ? document.querySelector('.status-opt-quotation.active').getAttribute('data-value') : ''
  startPeriodOrder = document.querySelector('#start-date-quotation').value
  endPeriodOrder = document.querySelector('#end-date-quotation').value
  quotationLists = ''
  loadData('loadQuo', {startPeriod : startPeriodOrder, endPeriod : endPeriodOrder, delivery: "yes"}).then(function(newData) {
    quotationLists = newData.data
    countQuotation = {
      completed: 0,
      delivery: 0,
    }
    console.log('quotationLists', quotationLists)
    noOrder = 0
  }).then(() => {
    openLoader()
    tableQuotationBody.innerHTML = ``
    $('#table-quotation').DataTable().clear().destroy()
    document.querySelector('#table-quotation-section').style.display = 'none'
    document.querySelector('#quotation-lists-no-data').style.display = 'grid'
    noOrder = 0
  }).then(() => {
    if(Object.keys(quotationLists).length > 0){
      document.querySelector('#table-quotation-section').style.display = 'grid'
      document.querySelector('#quotation-lists-no-data').style.display = 'none'
    }
    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => { cb.innerHTML = `<option value="0">-- Select Drawing ID --</option>` })
    for (key in quotationLists) {
      noOrder++
      statusQuotationValue = quotationLists[key]['status_order']
      jobNumber = quotationLists[key]['job_number']
      drawingId = quotationLists[key]['drawing_id']
      customerName = quotationLists[key]['customer_name']
      countQuotation[statusQuotationValue] += 1
      if(statOrder && statOrder != statusQuotationValue) continue
      
      tableQuotationBody.innerHTML += `<tr data-status="${quotationLists[key].status}"></tr>`
      tableQuotationBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-quotation"])

      document.querySelectorAll('.opt-drawing-id-print').forEach(cb => { 
        cb.innerHTML += `<option value="${drawingId}">${drawingId}</option>`
        setPluginSelect2(document.getElementById(cb.id));
      })
      
      for (keyValue in quotationLists[key]) {
        value = quotationLists[key][keyValue]
        
        if(keyValue == "no") value = noOrder
        text = value
        if(keyValue == "action" || keyValue == "view") value = keyValue
        
        if(keyValue.includes('total') || keyValue.includes('kurs_rate') ){
          if(keyValue == 'total_kurs'){
            value = parseFloat(quotationLists[key]['total'] / quotationLists[key]['kurs_rate']).toFixed(2)
            text = `${thousandFormat(value, true, newestKursList[quotationLists[key]['kurs']]['country_curr_symbol'])}`
          } 
          else text = `${thousandFormat(value, true)}`
        }

        if(keyValue == "product_type"){
          text = `${value}`
        }

        if(keyValue == "status"){
          text = `${quoStatusLists[value]}`
        }
        
        if(keyValue == "treatment"){
          text = `( ${value} ) ${quotationLists[key]['special_treatment']}`
        }
        
        if(keyValue.includes('date')){
          value = value.split('T')[0]
          text = value.replaceAll("-", "/")
          if(value == "0001-01-01" && keyValue == "delivery_date") text = "Not Set Yet"
        }
        
        if(keyValue == "status_order") text = `<button class="status-col-quotation ${value}" value="${value}">${firstUppercase(value)}</button>`
        if(keyValue == "qty") text = thousandFormat(value)
        if(keyValue == "price" || keyValue == "amount") text = thousandFormat(value)
        tableQuotationBody.querySelector('tr:last-child .col-'+ keyValue).setAttribute('data-' + keyValue, value)
        tableQuotationBody.querySelector('tr:last-child .col-'+ keyValue).innerHTML += text 
      }
    }
  }).then(() => {
    closeLoader()
    hideColumns(tableQuotation, ['quo_id'])
    disabledDownload = false
    if(!checkPrivileged('print', 'quotation', true)) disabledDownload = true 
    setBasicDataTablePlugin($('#table-quotation'), false, -1, disabledDownload)
    for (const statusQuotation in countQuotation) {
      textStatusBox = `Sales Order`
      if(statusQuotation == "delivery") textStatusBox = `Quotation`
      document.querySelector(`.status-opt-quotation[data-value="${statusQuotation}"]`).innerHTML = `${textStatusBox} : <b>${countQuotation[statusQuotation]}</b>` 
    }

    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
      setPluginSelect2($(`#${$(this).attr('id')}`))
    })
  })
}

// BUTTON ACT FOR COMPLETED OR SET DELIVERY DATE --ir
document.querySelectorAll('.quotation-delivery-act').forEach(button => {
  button.onclick = function() {
    selectedRow = tableQuotation.querySelectorAll('tr.selected')
    if(selectedRow.length < 1) {
      Swal.fire({
        title: 'Hold on!',
        text: 'Please select product order first !',
        icon: 'info',
      })
      return
    }
    selectedRow = tableQuotation.querySelector('tr.selected')
    deliveryDate = selectedRow.querySelector('.col-delivery_date').getAttribute('data-delivery_date')
    statusRow = selectedRow.querySelector('.status-col-quotation').value
    selectedAct = this.value
  
    if(selectedAct == "completed" && deliveryDate == "0001-01-01"){
      Swal.fire({
        title: 'Hold on!',
        text: 'Delivery date on selected product order are not set yet!',
        icon: 'info',
      })
      return
    }
    
    if(statusRow == "completed"){
      Swal.fire({
        title: 'Hold on!',
        text: 'Selected product order are completed!',
        icon: 'info',
      })
      return
    }
  
    updateProduct('update', true, selectedAct)
  }
})

// FUNCTION TO UPDATE PRODUCT ON SELECTED ORDER --ir
function updateProduct(act, proceed, statusProceed) {
  if(!checkPrivileged('update', 'quotation')) return false
  selectedRow = tableQuotation.querySelector('tr.selected')
  deliveryDate = document.querySelector('#delivery-quotation-date').value
  if(statusProceed == "completed") deliveryDate = selectedRow.querySelector('.col-delivery_date').getAttribute('data-delivery_date')
  jobNumber = selectedRow.querySelector('.col-job_number').getAttribute('data-job_number')
  drawingId = selectedRow.querySelector('.col-drawing_id').getAttribute('data-drawing_id')
  idDrawingOrder = selectedRow.querySelector('.col-id').getAttribute('data-id')
  customerName = selectedRow.querySelector('.col-customer_name').getAttribute('data-customer_name')
  productName = selectedRow.querySelector('.col-product_name').getAttribute('data-product_name')
  orderDate = selectedRow.querySelector('.col-order_date').getAttribute('data-order_date')
  poNo = selectedRow.querySelector('.col-po_no').getAttribute('data-po_no')
  dueDate = selectedRow.querySelector('.col-due_date').getAttribute('data-due_date')
  
  // CHECK DELIVERY DATE FIELD --ir
  if (statusProceed == "delivery" && !deliveryDate) {
    Swal.fire({
      title: 'Hold on!',
      text: 'Please select delivery date first !',
      icon: 'info',
    })
    return
  }

  infoSwal = `<span>Job Number : <b> ${jobNumber} </b></span><br> `
  infoSwal += `<span>Customer : <b> ${customerName} </b></span><br>`
  infoSwal += `<span>Po No / Job Name: <b> ${poNo} </b></span><br>`
  infoSwal += `<span>Order Date : <b> ${returnSelectedDateConvert(orderDate, 'ymdTextShort')} </b></span><br> `
  infoSwal += `<span>Due Date : <b> ${returnSelectedDateConvert(dueDate, 'ymdTextShort')} </b></span><br> `
  infoSwal += `<span>Delivery Date : <b> ${returnSelectedDateConvert(new Date(deliveryDate), 'ymdTextShort')} </b></span><br>`
  infoSwal += `<span>Product Name: <b> ${productName} </b></span><br>`
  iconSwal = `<i class="fa fa-pencil-alt"></i>`
  textSwal = `change delivery date`
  if(statusProceed == "completed") textSwal = `set completed on`
  qSwal = `Are you sure to `+ textSwal +` this product order? <br><br>` + infoSwal
  
  Swal.fire({
    title: "Hold on!",
    html: qSwal,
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
        url: 'updateProductOrder',
        type: 'POST',
        dataType: "JSON",
        data: {
          job_number: jobNumber,
          drawing_id: drawingId,
          id: idDrawingOrder,
          po_no: poNo,
          customer_name: customerName,
          product_name: productName,
          act: act, 
          status_order: statusProceed, 
          proceed: proceed, 
          delivery_date: deliveryDate, 
        }, 
        beforeSend: function (){
          openLoader()
        }, success: function (data){
          if(data == "success"){
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully `+textSwal+` selected product order! <br><br>` + infoSwal
            })

            // UPDATE STATUS ORDER AND DELIVERY DATE --ir
            if(proceed){
              selectedRow.querySelector(`.col-status_order`).setAttribute(`data-status_order`, statusProceed)
              selectedRow.querySelector(`.status-col-quotation`).value = statusProceed
              selectedRow.querySelector(`.status-col-quotation`).innerHTML = firstUppercase(statusProceed)
              selectedRow.querySelector(`.status-col-quotation`).classList.remove('delivery', 'completed')
              selectedRow.querySelector(`.status-col-quotation`).classList.add(statusProceed)
              if(statusProceed == "completed"){
                countQuotation['delivery'] = (parseInt(countQuotation['delivery']) - 1) 
                countQuotation[statusProceed] = (parseInt(countQuotation[statusProceed]) + 1)
              }else{
                selectedRow.querySelector(`.col-delivery_date`).setAttribute(`data-delivery_date`, deliveryDate)
                selectedRow.querySelector(`.col-delivery_date`).innerHTML = returnSelectedDateConvert(deliveryDate, 'ymd').replaceAll('-', '/')
              }
              
              for (const statusOrder in countQuotation) {
                document.querySelector(`.status-opt-quotation[data-value="${statusOrder}"]`).innerHTML = `${firstUppercase(statusOrder)} : <b>${countQuotation[statusOrder]}</b>` 
              }
            }
          }else{
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to product on selected order! <br><br>` + infoSwal
            })
          }
        }, complete: function (){
          closeLoader()
        }
      })
    }else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${textSwal} this product order! <br><br>` + infoSwal
      })
    }
  })
}

function updateQuotation(act, quo_id) {
  actQuo = act
  if(act == "revision") act = "update" 
  console.log(act, quo_id)
  if (!checkPrivileged(act, 'quotation')) return false;

  let QuoName = document.querySelector("#modal-adm-doc #adm-title").value;
  let CompanyId = document.querySelector("#modal-adm-doc #adm-company").value;
  let CompanyName = document.querySelector("#modal-adm-doc .adm-company-name").innerText;
  let QuoNo = document.querySelector("#modal-adm-doc .adm-quo-no-text").innerText;
  let QuoUp = document.querySelector("#modal-adm-doc .adm-up-quo-text").innerText;
  let QuoCc = document.querySelector("#modal-adm-doc .adm-cc-quo-text").innerText;
  let CustTelp = document.querySelector("#modal-adm-doc .adm-company-telp").innerText;
  let CustFax = document.querySelector("#modal-adm-doc .adm-company-fax").innerText;
  let QuoRev = document.querySelector("#modal-adm-doc .adm-quo-rev-text").innerText;
  let QuoDate = document.querySelector("#modal-adm-doc .adm-quo-date-text").innerText;
  let QuoDue = document.querySelector("#modal-adm-doc .adm-quo-due-text").innerText;
  let QuoPosApprov = document.querySelector("#modal-adm-doc .adm-approve-pos-quo-text").innerText;
  let QuoApprov = document.querySelector("#modal-adm-doc .adm-approve-quo-text").innerText;
  let QuoPosCheck = document.querySelector("#modal-adm-doc .adm-check-pos-quo-text").innerText;
  let QuoCheck = document.querySelector("#modal-adm-doc .adm-check-quo-text").innerText;
  let QuoPosMade = document.querySelector("#modal-adm-doc .adm-made-pos-quo-text").innerText;
  let QuoMade = document.querySelector("#modal-adm-doc .adm-made-quo-text").innerText;
  let ProductNote = document.querySelector("#modal-adm-doc .adm-note-quo-text").innerText;
  let QuoPph = document.querySelector("#modal-adm-doc #adm-pph").value;
  let QuoPpn = document.querySelector("#modal-adm-doc #adm-ppn").value;
  let QuoKurs = document.querySelector("#adm-company-kurs").value;
  let QuoTitle = document.querySelector("#adm-title-product-quo").value;
  let QuoEstimate = document.querySelector("#adm-delivery-quo").value;
  let QuoEmail = document.querySelector("#adm-email-quo").value;
  let QuoDiscount = document.querySelector("#adm-discount-quo").value;
  let QuoKursRate = newestKursList[QuoKurs]['kurs_after'];
  let QuoSubTtl = document.querySelector("#modal-adm-doc .quo-product-sub-amount-preview").getAttribute('data-value');
  let QuoPphValue = document.querySelector("#modal-adm-doc .adm-pph-text-value").getAttribute('data-value');
  let QuoPpnValue = document.querySelector("#modal-adm-doc .adm-ppn-text-value").getAttribute('data-value');
  let QuoTtl = document.querySelector("#modal-adm-doc .quo-product-total-amount-preview").getAttribute('data-value');

  QuoSubTtl = parseFloat(QuoSubTtl * QuoKursRate).toFixed(2)
  QuoDiscountTtl = parseFloat(QuoSubTtl * parseFloat(QuoDiscount / 100)).toFixed(2)
  QuoPphValue = parseFloat(QuoPphValue * QuoKursRate).toFixed(2)
  QuoPpnValue = parseFloat(QuoPpnValue * QuoKursRate).toFixed(2)
  QuoTtl = parseFloat(QuoTtl * QuoKursRate).toFixed(2)

  // Mengumpulkan data produk
  let products = [];
  document.querySelectorAll('#product-quotation-lists .product-quotation-box').forEach((productBox) => {
    ProductQty = productBox.querySelector('.quo-product-qty-field').value
    ProductPrice = productBox.querySelector('.quo-product-price-field').value
    let product = {
      ProductDesc: productBox.querySelector('.quo-product-name-field').value,
      ProductSize: productBox.querySelector('.quo-product-size-field').value,
      ProductMat: productBox.querySelector('.quo-product-material-field').value,
      ProductQty: ProductQty,
      ProductPrice: ProductPrice,
      ProductAmount: parseFloat(parseFloat(ProductPrice) * parseFloat(ProductQty)).toFixed(2),
    };
    products.push(product);
  });

  console.log(QuoName, '-', CompanyName, '-', QuoUp, '-', QuoCc, '-', CustTelp, '-', CustFax, '-', QuoNo, '-', QuoRev, '-', QuoDate, '-', QuoDue, '-', QuoPosApprov, '-', QuoApprov, '-', QuoPosCheck, '-', QuoCheck, '-', QuoPosMade, '-', QuoMade, '-', products, '-', ProductNote, '-', QuoPph, '-', QuoPpn, '-', QuoSubTtl, '-', QuoPphValue, '-', QuoPpnValue, '-', QuoTtl);

  if (!QuoName || !CompanyName || !QuoNo) {
    Swal.fire(
      'Hold on!',
      'Please input all fields',
      'warning'
    );
    return false;
  }

  let infoSwal = `<span>Quotation Document : <b> ${QuoName} </b></span><br> `;
  infoSwal += `<span>Send To : <b> ${CompanyName} </b></span><br> `;
  infoSwal += `<span>Quotation No : <b> ${QuoNo} </b></span><br> `;

  let iconSwal = `<i class="fa fa-plus"></i>`;
  if (act === "update") iconSwal = `<i class="fas fa-pencil-alt"></i>`;

  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to ${actQuo} this Quotation? <br><br>` + infoSwal,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: `${iconSwal} Yes, ${actQuo} this!`,
    confirmButtonAriaLabel: 'Update!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: "Print Quotation?",
        text: `Do you want to print quotation?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: colorThemes["b7-clr-org-1"],
        cancelButtonColor: colorThemes["b7-clr-blu-2"],
        confirmButtonText: '<i class="fa fa-print"></i> Yes, print it!',
        cancelButtonText: '<i class="fa fa-times"></i> No, thanks.',
        confirmButtonAriaLabel: 'Print!',
        cancelButtonAriaLabel: 'No print',
      }).then((printResult) => { // changed from 'result' to 'printResult'
        if (printResult.isConfirmed) {
          printPreviewQuotation(false, 'adm-preview-section');
        }
        $.ajax({
          url: '/updateQuo',
          type: 'POST',
          dataType: "JSON",
          contentType: "application/json",
          data: JSON.stringify({
            act: actQuo,
            quo_id: quo_id,
            quo_name: QuoName,
            company_id: CompanyId,
            company_name: CompanyName,
            quo_up: QuoUp,
            quo_cc: QuoCc,
            customer_phone: CustTelp,
            customer_fax: CustFax,
            quo_no: QuoNo,
            quo_rev: QuoRev,
            quo_date: QuoDate,
            quo_due_date: QuoDue,
            quo_approv_pos: QuoPosApprov,
            quo_approv: QuoApprov,
            quo_check_pos: QuoPosCheck,
            quo_check: QuoCheck,
            quo_made_pos: QuoPosMade,
            quo_made: QuoMade,
            product_note: ProductNote,
            quo_pph: QuoPph,
            quo_ppn: QuoPpn,
            kurs: QuoKurs,
            kurs_rate: QuoKursRate,
            quo_sub_ttl: QuoSubTtl,
            quo_pph_value: QuoPphValue,
            quo_ppn_value: QuoPpnValue,
            quo_ttl: QuoTtl,
            quo_title: QuoTitle,
            quo_estimate: QuoEstimate,
            quo_email: QuoEmail,
            quo_discount: QuoDiscount,
            quo_discount_ttl: QuoDiscountTtl,
            products: products
          }),
          beforeSend: function () {
            openLoader();
          },
          success: function (data) {
            if (data === "success") {
              Swal.fire({
                title: '<strong>Success</strong>',
                icon: 'success',
                html: `Successfully ${actQuo} this Quotation! <br><br>` + infoSwal
              });
            } else {
              Swal.fire({
                title: '<strong>Hold on!</strong>',
                icon: 'warning',
                html: `Failed to ${actQuo} this Quotation! <br><br>` + infoSwal
              });
            }
          },
          complete: function () {
            closeLoader();
            closeModal();
            setQuotation();
          }
        });
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${actQuo} this Quotation! <br><br>` + infoSwal
      });
    }
  });

}


// SET MATERIAL LISTS ON PRODUCT QUOTRATION --ir
for (const mat in materialLists) {
  document.querySelector('.quo-product-material-field').innerHTML += `
    <option value="${mat}">${materialLists[mat]['material']}</option>
  `
}

// PLACEHOLDER FOR PRODUCT FIELDS --ir
productBoxList = document.querySelector('#product-quotation-template')
productListQuoSection = document.querySelector('#product-quotation-lists')
productPreList = document.querySelector('#product-quotation-field-preview')
productListPreview = document.querySelector('#adm-preview-section #product-lists-quo-preview')

document.querySelector('#add-product-quotation').onclick = function () {
  // CLONE SECTION PRODUCT FIELD BOXES AND ON PREVIEW SECTION --ir
  cloneBoxProd = productBoxList.cloneNode(true)
  productListQuoSection.insertAdjacentHTML('beforeend', `<div class="product-quotation-box">`)
  lastProductQuo = productListQuoSection.querySelector('.product-quotation-box:last-child') 
  lastProductQuo.innerHTML += cloneBoxProd.innerHTML
  
  cloneBoxProdPreview = productPreList.cloneNode(true)
  productListPreview.innerHTML += `<tr class="prod-quo-box-preview-row"></tr>`
  cloneBoxProdPreview.querySelectorAll('span').forEach(obj => {
    productListPreview.querySelector('.prod-quo-box-preview-row:last-child').innerHTML += `
      <td class="${obj.getAttribute('class')}" style="${obj.getAttribute('style')}"></td>
    `
  })
  lastProductQuoPreview = productListPreview.querySelector('.prod-quo-box-preview-row:last-child') 
  lastProductQuoPreview.removeAttribute('id')

  // SET ORDER PRODUCT ON BOX FIELDS AND PREVIEW --ir
  countProductQuo = productListQuoSection.querySelectorAll('.product-quotation-box').length
  lastProductQuo.setAttribute('data-order', parseInt(countProductQuo))
  lastProductQuo.querySelector('.quo-product-no-box label').innerHTML = `No ${parseInt(countProductQuo)}`
  lastProductQuoPreview.setAttribute('data-order', parseInt(countProductQuo))
  lastProductQuoPreview.querySelector('.quo-product-no-preview').innerHTML = `${parseInt(countProductQuo)}`

  // TRIGGER FOR CANCEL SELECTED PRODUCT --ir
  document.querySelectorAll('.cancel-product').forEach(element => {
    element.onclick = function () {
      noProduct = element.closest('.product-quotation-box').getAttribute('data-order') 
      element.closest('.product-quotation-box').remove()
      productListPreview.querySelector(`.prod-quo-box-preview-row[data-order="${noProduct}"]`).remove()

      // REORDER PRODUCT ORDER --ir
      noOrder = 1
      productListPreview.querySelectorAll(`.prod-quo-box-preview-row`).forEach(element => {
        console.log("noOrder", noOrder)
        element.setAttribute('data-order', noOrder)
        element.querySelector('.quo-product-no-preview').innerHTML = noOrder
        productListQuoSection.querySelector('.product-quotation-box').setAttribute('data-order', noOrder)
        productListQuoSection.querySelector('.product-quotation-box .quo-product-no-box label').innerHTML = `No ${noOrder}`
        noOrder++
      })

      calcTotalProdQuo()
    }
  })
}

// ONKEYUP FIELDS BOX AND DYNAMICALLY SET IN PREVIEW SECTION --ir
function triggerChangeFieldQuo(element) {
  classField = element.getAttribute('class').replace('field', 'preview')
  orderBox = element.closest('.product-quotation-box').getAttribute('data-order')
  valuePreview = element.value
  valueField = element.value
  selectedRowPreview = productListPreview.querySelector(`.prod-quo-box-preview-row[data-order="${orderBox}"]`)
  selectedFieldPreview = selectedRowPreview.querySelector(`.${classField}`)
  statusProduct = element.closest('.product-quotation-box').getAttribute('data-status')
  
  kursValue = document.querySelector('#adm-company-kurs').value
  kursSymbol = ``
  
  // SET VALUE PREVIEW --ir
  if(classField.includes('product-name')){
    statusProductText = ''
    if(statusProduct == "rejected") valuePreview += ' (Rejected)'
    console.log(statusProduct, valuePreview)
  }

  // SET VALUE PREVIEW --ir
  if(classField.includes('price')){
    if(kursValue != "ID"){
      valuePreview = parseFloat(valuePreview / newestKursList[kursValue]['kurs_after']).toFixed(2)
      valueField = parseFloat(valueField / newestKursList[kursValue]['kurs_after']).toFixed(2)
      kursSymbol = newestKursList[kursValue]['country_curr_symbol'] 
    } 
    valuePreview = thousandFormat(valuePreview, true, kursSymbol)
  } 
  if(classField.includes('size')) valuePreview = `Dia. ${valuePreview}`
  selectedFieldPreview.innerHTML =  valuePreview
  selectedFieldPreview.setAttribute('data-value', valueField)
  
  // IF KEYUP ON QTY AND PRICE FIELDS --ir
  if(classField.includes('price') || classField.includes('qty')){
    qtyBox = selectedRowPreview.querySelector('.quo-product-qty-preview').getAttribute('data-value')
    priceBox = selectedRowPreview.querySelector('.quo-product-price-preview').getAttribute('data-value')
    if(!qtyBox) qtyBox = 1
    if(!priceBox) priceBox = 0
    amountBox = parseFloat(parseFloat(priceBox) * parseInt(qtyBox)).toFixed(2)
    if(statusProduct == "rejected") amountBox = 0
    selectedRowPreview.querySelector('.quo-product-amount-preview').innerHTML = thousandFormat(amountBox, true, kursSymbol)
    selectedRowPreview.querySelector('.quo-product-amount-preview').setAttribute('data-value', amountBox)
    calcTotalProdQuo(kursValue, kursSymbol)
  }
}

// SET STATUS PRODUCT AND DYNAMICALLY SET THE AMOUNT AND STATUS PRODUCT TEXT BASED ON SELECTED OPTION --ir
function setStatusProduct(el) {
  if(el.value == 'approve'){
    el.value = 'rejected'
    el.innerHTML = `<i class="fa fa-times"></i> Rejected`
  } else {
    el.innerHTML = `<i class="fa fa-check"></i> Approve`
    el.value = 'approve'
  } 
  el.closest('.product-quotation-box').setAttribute('data-status', el.value)
  el.closest('.product-quotation-box').querySelector('.quo-product-qty-field').onkeyup()
  el.closest('.product-quotation-box').querySelector('.quo-product-name-field').onkeyup()
  calcTotalProdQuo()
}

// FUNCTION TO CALCULATE TOTAL AMOUNT AND ITS FEE --ir
function calcTotalProdQuo(kursValue, kursSymbol) {
  kursValue = document.querySelector('#adm-company-kurs').value
  kursSymbol = ``
  if(kursValue != "ID") kursSymbol = newestKursList[kursValue]['country_curr_symbol'] 

  subTotalAmount = 0
  totalAmount = 0
  productListPreview.querySelectorAll('.quo-product-amount-preview').forEach(element => {
    subTotalAmount += parseFloat(element.getAttribute('data-value'))
  })
  subTotalAmount = parseFloat(subTotalAmount).toFixed(2)
  admPreviewSection.querySelector('.quo-product-sub-amount-preview').innerHTML = thousandFormat(subTotalAmount, true, kursSymbol)
  admPreviewSection.querySelector('.quo-product-sub-amount-preview').setAttribute('data-value',subTotalAmount)
  ppnValue = admPreviewSection.querySelector('.adm-ppn-text').getAttribute('data-value')
  pphValue = admPreviewSection.querySelector('.adm-pph-text').getAttribute('data-value')
  discountValue = admPreviewSection.querySelector('.adm-discount-quo-text').getAttribute('data-value')
  if(!ppnValue) ppnValue = 0
  if(!pphValue) pphValue = 0
  if(!discountValue) discountValue = 0
  
  ppnValue = parseFloat(parseFloat(subTotalAmount) * (parseFloat(ppnValue) / 100)).toFixed(2)
  pphValue = parseFloat(parseFloat(subTotalAmount) * (parseFloat(pphValue) / 100)).toFixed(2)
  discountValue = parseFloat(parseFloat(subTotalAmount) * (parseFloat(discountValue) / 100)).toFixed(2)
  totalAmount = parseFloat((parseFloat(subTotalAmount) + parseFloat(ppnValue) + parseFloat(pphValue)) - parseFloat(discountValue)).toFixed(2)
  admPreviewSection.querySelector('.adm-ppn-text-value').innerHTML = thousandFormat(ppnValue, true, kursSymbol)
  admPreviewSection.querySelector('.adm-ppn-text-value').setAttribute('data-value',ppnValue)
  admPreviewSection.querySelector('.adm-pph-text-value').innerHTML = thousandFormat(pphValue, true, kursSymbol)
  admPreviewSection.querySelector('.adm-pph-text-value').setAttribute('data-value',pphValue)
  admPreviewSection.querySelector('.adm-discount-text-value').innerHTML = thousandFormat(discountValue, true, kursSymbol)
  admPreviewSection.querySelector('.adm-discount-text-value').setAttribute('data-value',discountValue)
  admPreviewSection.querySelector('.quo-product-total-amount-preview').innerHTML = thousandFormat(totalAmount, true, kursSymbol)
  admPreviewSection.querySelector('.quo-product-total-amount-preview').setAttribute('data-value',totalAmount)
}

async function printPreviewQuotation(el, boxId) {
  openLoader()

  $('.content-wrap .row-plugin').remove();
  $('.content-wrap').append(`
    <div class="row-plugin">
      <script src="../../assets/plugins/html2canvas/html2canvas-1-4-1.min.js"></script>
      <script src="../../assets/plugins/jspdf/jspdf-2-5-1.umd.min.js"></script>
    </div>
  `);

  if (el == false) {
    actionPrint = 'generatePdf'
  } else {
    actionPrint = el.getAttribute('action')
  }

  cloneCanvas = document.querySelector('#form-adm-quotation .canvas-content').cloneNode(true)
  elWrapId = document.getElementById(boxId)
  wrapId = boxId

  if (actionPrint == 'view') {
    quoNoVal = el.getAttribute('data-quo_no')
    document.getElementById('print-preview-box').innerHTML = " "
    // document.getElementById('print-preview-box').appendChild(cloneCanvas)
    document.getElementById('modal-print-preview').classList.add('show')

    console.log('boxId', boxId)
    await setValuePrintCanvas(wrapId, quoNoVal)
    openModal(modals[0])
    closeLoader()
  }

  if (actionPrint == 'generatePdf') {
    canvasWidth = 710
    canvasHeight = 1005
    pdfWidth = canvasWidth + 27
    pdfHeight = canvasHeight + 30
    canvasName = 'page-canvas'
    canvasType = 'P';
    countPage = document.querySelectorAll('#' + wrapId + ' .canvas-content').length
    fileType = 'filePdf'
    fileName = elWrapId.querySelector(`.adm-quo-no-text`).textContent + '(' + elWrapId.querySelector(`.adm-company-name`).textContent + ')'

    document.getElementById('report-print-temp').innerHTML = ''
    await new Promise((resolve, reject) => {
      document.querySelectorAll('#' + boxId + ' .canvas-content').forEach((canvas, index) => {
        const clonedCanvas = canvas.cloneNode(true)
        document.getElementById('report-print-temp').appendChild(clonedCanvas)
      });
      resolve('ok')
    })

    await new Promise((resolve, reject) => {
      document.querySelectorAll('#report-print-temp .canvas-content').forEach((canvas, index) => {
        const pageNo = index + 1;
        canvas.setAttribute('id', `page-canvas${pageNo}`)
      })
      resolve('ok')
    })

    await new Promise((resolve, reject) => {
      wrapPrintTemp = $(`#report-print-temp`)
      wrapPrintTemp.find('button, span, h2, h3, h4, td, th, p').css({
        "font-family": "'PT Sans', sans-serif",
        "color": "black",
        "font-size": "11px",
      });
      wrapPrintTemp.find('.title-text').css({
        "font-size": "18px",
        "font-weight": "bold",
      });

      wrapPrintTemp.find('td,th').css({
        "background": "white",
      })
      resolve('ok')
    })

    setTimeout(async () => {
      await generateMultiplePDF(pdfWidth, pdfHeight, canvasName, canvasType, countPage, fileType, fileName).then(() => {
        // AFTER PRINT
        $('.row-plugin').remove()
        closeLoader()
      })
    }, 3000)

  }
}


async function setValuePrintCanvas(wrapId, quoNo) {
  startPeriodOrder = document.querySelector('#start-date-quotation').value
  endPeriodOrder = document.querySelector('#end-date-quotation').value
  wrapPintContent = document.getElementById(wrapId)
  console.log('wrapId', wrapId)

  newData = await loadData('loadQuoView', { startPeriod: startPeriodOrder, endPeriod: endPeriodOrder, delivery: "yes" })
  quotationLists = newData.data
  dataDetail = quotationLists[quoNo].details,
  console.log('quotationLists', quotationLists)
  console.log('dataDetail', dataDetail)

  // SET PRODUCT DETAIL VALUE--- Zaen
  dataDetail.forEach((detail, index) => {
    if (dataDetail.length < 18) {
      if (index % 15 === 0) {
        canvasClone = document.querySelector('#form-adm-quotation .canvas-content').cloneNode(true)
        document.getElementById('print-preview-box').appendChild(canvasClone).length
      }
    }

    if (dataDetail.length > 18) {
      if (index % 18 === 0) {
        canvasClone = document.querySelector('#form-adm-quotation .canvas-content').cloneNode(true)
        document.getElementById('print-preview-box').appendChild(canvasClone).length
      }
    }
    document.querySelector('#preview-print-content .canvas-content:last-child .product-list-quo-print').innerHTML += `
    <tr>
      <td class="quo-product-no-preview" style="text-align: center; border-bottom: 0 !important; border-top: 0 !important; border-left: 0 !important; padding: 4px 2px">${index + 1}</td>
      <td class="quo-product-name-preview" style="border-bottom: 0 !important; border-top: 0 !important; padding: 4px 2px;">${detail.description}</td>
      <td class="quo-product-size-preview" style="border-bottom: 0 !important; border-top: 0 !important; padding: 4px 2px">Dia. ${detail.size}</td>
      <td class="quo-product-material-preview" style="text-align: center; border-bottom: 0 !important; border-top: 0 !important; padding: 4px 2px;">${detail.material}SKD61</td>
      <td class="quo-product-qty-preview" style="text-align: center; border-bottom: 0 !important; border-top: 0 !important; padding: 4px 2px;">${detail.qty}</td>
      <td class="quo-product-price-preview" style="text-align: center; border-bottom: 0 !important; border-top: 0 !important;" >${detail.unit_price}</td>
      <td class="quo-product-amount-preview" style="text-align: center; border-bottom: 0 !important; border-top: 0 !important; border-right: 0 !important; padding: 4px 2px;"> ${detail.price}</td>
    </tr>
  `
  });

  // SET HEADER VALUE---  Zaen
  printValue = [{
    "adm-company-name": quotationLists[quoNo].customer_name,
    "adm-company-telp": quotationLists[quoNo].customer_telp,
    "adm-company-fax": quotationLists[quoNo].customer_fax,
    "adm-up-quo-text": quotationLists[quoNo].quo_up,
    "adm-quo-no-text": quoNo,
    "adm-quo-rev-text": quotationLists[quoNo].quotation_rev,
    "adm-note-quo-text": quotationLists[quoNo].quo_noted,
    "adm-quo-date-text": quotationLists[quoNo].quotation_date,
    "adm-quo-due-text": quotationLists[quoNo].quotation_due,
    "adm-ppn-text": `SVAT(${quotationLists[quoNo].quo_ppn})%`,
    "adm-pph-text": `PPH(${quotationLists[quoNo].quo_pph})%`,
    "adm-ppn-text-value": quotationLists[quoNo].quo_ppn_value,
    "adm-pph-text-value": quotationLists[quoNo].quo_pph_value,
    "quo-product-sub-amount-preview": quotationLists[quoNo].quo_sub_tll,
    "quo-product-total-amount-preview": quotationLists[quoNo].quo_ttl,
    "adm-approve-quo-text": quotationLists[quoNo].quo_approv,
    "adm-approve-pos-quo-text": quotationLists[quoNo].quo_approv_pos,
    "adm-check-quo-text": quotationLists[quoNo].quo_check,
    "adm-check-pos-quo-text": quotationLists[quoNo].quo_check_pos,
    "adm-check-quo-text": quotationLists[quoNo].quo_check,
    "adm-check-pos-quo-text": quotationLists[quoNo].quo_check_pos,
    "adm-made-quo-text": quotationLists[quoNo].quo_made,
    "adm-made-pos-quo-text": quotationLists[quoNo].quo_made_pos,
  }]

  printValue.forEach(data => {
    for (let key in data) {
      wrapPintContent.querySelectorAll(`.${key}`).forEach(element => {
        element.innerHTML = `${data[key]}`
      });
    }
  });

  wrapCanvasPreview = document.querySelectorAll('#preview-print-content .canvas-content')
  // HIDE FOOTER TTD --- Zaen
  if (wrapCanvasPreview.length > 1) {
    document.querySelectorAll('#print-preview-box .wrap-ttd-print').forEach(ttd => {
      ttd.style.display = 'none'
    })
    document.querySelector('#print-preview-box .canvas-content:last-child .wrap-ttd-print').style.display = 'table'
  }

  // SET PAGE OF PAGE NO --- Zaen
  wrapCanvasPreview.forEach((canvas, index) => {
    const pageNo = index + 1;
    canvas.querySelector('.page-no').innerHTML = `Page ${pageNo} of ${wrapCanvasPreview.length}`
  })
}

async function generateMultiplePDF(pdfWidth, pdfHeight, canvasName, canvasType, countPage, fileType, fileName) {
  return new Promise(async (resolve, reject) => {
    await setTimeout(async () => {
      var jsPDF = window.jspdf.jsPDF;
      const ttlPage = countPage
      if (canvasType == 'L') {
        var doc = new jsPDF('L', 'px', [pdfWidth, pdfHeight])
      }
      if (canvasType == 'P') {
        var doc = new jsPDF('P', 'px', [pdfHeight, pdfWidth])
      }

      for (let i = 0; i < ttlPage; i++) {
        if (i > 0) {
          doc.addPage();
        }
        const pageElement = await document.getElementById(`${canvasName}${i + 1}`);
        const yPosition = i * pdfHeight;
        if (pageElement) {
          await doc.html(pageElement, {
            x: 0,
            y: yPosition
          });
        }
      }
      if (fileType == 'filePdf') {
        doc.save(fileName + '.pdf');
      }
      if (fileType == 'fileTab') {
        window.open(doc.output('bloburl'));
      }
      resolve('ok');
    }, 2000);
  });
}

tableDetail = document.querySelector('#table-quotation-detail')
tableDetailHead = tableDetail.querySelector('thead')
tableDetailBody = tableDetail.querySelector('tbody')

// FUNCTION TO LOAD ALL PRODUCT LISTS ON SELECTED QUOTATION --ir
function viewDetailProduct(el, act){
    loadData('loadQuotationDetail', {quo_no: el.getAttribute('data-quo_no')}).then(function(newData) {
      detailLists = newData.data
    }).then(() => {
      openLoader()
      tableDetailBody.innerHTML = ``
      $('#table-quotation-detail').DataTable().clear().destroy()
    }).then(() => {
      for (key in detailLists) {
        tableDetailBody.innerHTML += `<tr data-detail="${detailLists[key].customer_id}"></tr>`
        tableDetailBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-quotation-detail"])
        for (keyValue in detailLists[key]) {
          value = detailLists[key][keyValue]
          text = firstUppercase(value)
          tableDetailBody.querySelector('tr:last-child .col-' + keyValue).setAttribute('data-' + keyValue, value)
          tableDetailBody.querySelector('tr:last-child .col-' + keyValue).innerHTML += text 
        }
      }
    }).then(() => {
      closeLoader()
      hideColumns(tableDetail, ['id'])
      disabledDownload = false
      if(!checkPrivileged('print', 'quotation', true)) disabledDownload = true 
      setBasicDataTablePlugin($('#table-quotation-detail'), false, 100, disabledDownload)
    })
}

// FUNCTION TO SET STATUS ON SELECTED QUOTATION --ir
function setStatusQuotation(el, act) {
  qSwal = `Are you sure to `+ act +` this qotation [NO : ${el.getAttribute('data-quo_no')}]?`
  iconSwal = `<i class="fa fa-pencil-alt"></i>`
  
  if (act == 'revision'){
    document.getElementById('adm-field-section').style.display = 'grid'
    Swal.fire({
      title: "Hold on!",
      html: qSwal,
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
        setDataQuotation(el, act)
      }else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire({
          title: '<strong>Cancelled!</strong>',
          icon: 'info',
          html: `Cancel to ${act} this qotation [NO : ${el.getAttribute('data-quo_no')}]`
        })
      }
    })
  } else if (act == 'view'){
    document.getElementById('adm-field-section').style.display = 'none'
    setDataQuotation(el, act)
  }


  function setDataQuotation(el, act){
    openLoader()
    quoHeader = ''
    quoDetail = ''
    loadData('loadQuoView', { quo_no: el.getAttribute('data-quo_no') }).then(function (newData) {
      quoHeader = newData.data[el.getAttribute('data-quo_no')]
      quoDetail = quoHeader['details']
      openAddDocAdm(act, el.getAttribute('data-quo_id'))

      // SET ALL THE HEADER DETAIL --ir
      modalAdmAdd.querySelector('#adm-title').innerHTML = `${quoHeader['quo_name']}`
      modalAdmAdd.querySelector('#adm-company-kurs').value = `${quoHeader['kurs']}`
      modalAdmAdd.querySelector('#adm-company').value = `${quoHeader['customer_id']}`
      modalAdmAdd.querySelector('#adm-company').onchange()
      convertFieldCol = {
        'quotation_no': 'adm-quo-no',
        'quotation_name': 'adm-title',
        'quotation_date': 'adm-quo-date',
        'quotation_due': 'adm-quo-due',
        'quotation_rev': 'adm-quo-rev',
        'customer_id': 'adm-company',
        'quo_noted': 'adm-note-quo',
        'quo_up': 'adm-up-quo',
        'quo_cc': 'adm-cc-quo',
        'quo_approv': 'adm-approve-quo',
        'quo_approv_pos': 'adm-approve-pos-quo',
        'quo_check': 'adm-check-quo',
        'quo_check_pos': 'adm-check-pos-quo',
        'quo_made': 'adm-made-quo',
        'quo_made_pos': 'adm-made-pos-quo',
        'quo_pph': 'adm-pph',
        'quo_ppn': 'adm-ppn',
        'quo_kurs': 'adm-company-kurs',
        'quo_title': 'adm-title-product-quo',
        'quo_estimate': 'adm-delivery-quo',
        'quo_email': 'adm-email-quo',
        'quo_discount': 'adm-discount-quo',
      }
      modalAdmAdd.querySelector('#adm-company-kurs').value = quoHeader['quo_kurs']
      for (const field in convertFieldCol) {
        inputField = modalAdmAdd.querySelector('#' + convertFieldCol[field])
        inputField.value = quoHeader[field]
        if (inputField.classList.contains('trigger-field')) inputField.onkeyup()
      }

      // SET ALL THE PRODUCT LISTS QUOTATION --ir
      for (const no in quoDetail) {
        document.querySelector('#add-product-quotation').onclick()
        lastProductQuo.querySelector('.quo-product-name-field').value = quoDetail[no]['description']
        lastProductQuo.querySelector('.quo-product-size-field').value = quoDetail[no]['size']
        lastProductQuo.querySelector('.quo-product-material-field').value = quoDetail[no]['material']
        lastProductQuo.querySelector('.quo-product-qty-field').value = quoDetail[no]['qty']
        lastProductQuo.querySelector('.quo-product-price-field').value = quoDetail[no]['unit_price']

        lastProductQuo.querySelector('.quo-product-name-field').onkeyup()
        lastProductQuo.querySelector('.quo-product-size-field').onkeyup()
        lastProductQuo.querySelector('.quo-product-material-field').onchange()
        lastProductQuo.querySelector('.quo-product-qty-field').onkeyup()
        lastProductQuo.querySelector('.quo-product-price-field').onkeyup()
      }
    })
    closeLoader()
  }
}


// OPEN MODAL FOR UPDATE PO AND ITS DATES ON SELECTED QUOTATION --ir
function openPoQuoModal(el, act) {
  openModal(modals[2])
  quo_no = el.getAttribute('data-quo_no');
  quo_id = el.getAttribute('data-quo_id');
  quo_name = el.closest('tr').querySelector('.col-quo_name').getAttribute('data-quo_name')
  customerName = el.closest('tr').querySelector('.col-customer_name').getAttribute('data-customer_name')
  document.querySelector('#title-customer-quo').innerHTML = `${quo_name} ( ${customerName} )`
  document.querySelector('#po-number-order').innerHTML = `Quotation No : ${quo_no}`
  document.querySelector('#add-sales-act').onclick = function() {
    setApprove(el, act, true)
  }
}

function setApprove(el, act, afterModal) {
  if(act == "approve" && !afterModal){
    openPoQuoModal(el, act) 
    return
  } 
  
  if(act == "approve" && afterModal){
    let isAllInputed = checkFieldAreInputedOnGroup('#header-info-order', [])
    if (!isAllInputed) {
      Swal.fire(
        'Hold on!',
        'Please input PO number, date order and its due date!',
        'warning',
      )
      return false
    }
  }

  const quo_no = el.getAttribute('data-quo_no');
  const quo_id = el.getAttribute('data-quo_id');

  
  quo_name = el.closest('tr').querySelector('.col-quo_name').getAttribute('data-quo_name')
  customerName = el.closest('tr').querySelector('.col-customer_name').getAttribute('data-customer_name')
  po_no = document.querySelector('#quo-po-no-field').value
  order_date = document.querySelector('#quo-order-date-field').value
  due_date = document.querySelector('#quo-due-date-field').value

  var formData = new FormData();
  formData.append('act', act);
  formData.append('quo_id', quo_id);
  formData.append('quo_no', quo_no);
  formData.append('po_no', po_no);
  formData.append('order_date', order_date);
  formData.append('due_date', due_date);

  let iconSwal = `<i class="fa fa-check"></i>`;
  if (act === "cancel") iconSwal = `<i class="fas fa-times"></i>`;
  infoSwal = `<span>Quotation Name : <b> ${quo_name} </b></span><br> `
  infoSwal += `<span>Quotation No : <b> ${quo_no} </b></span><br> `
  infoSwal += `<span>Customer : <b> ${customerName} </b></span>`
  qSwal = `Are you sure to `+ act +` this quotation? <br><br>` + infoSwal
  
  Swal.fire({
    title: "Hold on!",
    html: qSwal,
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
        url: '/approveQuo',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function(data) {
          if(data.message == 'failed') {
            Swal.fire(
              'Failed!',
              `${firstUppercase(act)} quotation failed!`,
              'error'
            );
          } else {
            Swal.fire(
              'Success!',
              `${firstUppercase(act)} quotation successfully!`,
              'success'
            );
          }
          setQuotation()
          closeModal()
        },
        error: function(error) {
          console.error('Error:', error);
          Swal.fire(
            'Error!',
            `${firstUppercase(act)} quotation failed!`,
            'error'
          );
        }
      });
    }else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this quotation! <br><br>` + infoSwal
      })
    }
  })
}
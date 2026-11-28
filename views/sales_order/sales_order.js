$(document).ready(function () {
  $("#header-modal-print-preview").on("click", function () {
    $('#modal-print-preview').removeClass('show')
    $('#print-preview-box').empty()
  });
});

// TRIGGER CLICK ON SALES ORDER --ir
document.querySelector('#quotation-order-link').onclick = function () {
  document.querySelector('#menu-quotation').onclick()
}

// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

modals = ["#modal-print-preview", "#modal-adm-doc"]
modalAdmAdd = document.querySelector('#modal-adm-doc')
admOptList = document.querySelector('#add-adm-doc-opts')
admOptText = document.querySelector('#modal-adm-do-text')
admDetailCompany = document.querySelector('#adm-company-section')
admPreviewSection = document.querySelector('#adm-preview-section')
modalAdmAdd = document.querySelector('#modal-adm-doc')
admOptList.innerHTML += `<button class="adm-doc-opt button-set quotation" value="quotation">Quotation</button>`

fillModalContent(modals)
setTables = ['table-order', 'table-order-detail', 'table-print-excel-po']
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
function openAddDocAdm() {
  openModal(modals[1])
  document.querySelector('.adm-header-section[data-adm="quotation"] .adm-header-button').onclick()
  document.querySelector('#adm-company').onchange()
  modalAdmAdd.setAttribute('data-act', '')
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
    // admFieldLists.setAttribute('data-adm', admTypeSelected)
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
  "adm-delivery-quo-text" : "Input Estimated Delivery Time",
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
tableOrder = document.querySelector('#table-order')
tableOrderHead = tableOrder.querySelector('thead')
tableOrderBody = tableOrder.querySelector('tbody')

// FILTER BY STATUS ORDER --ir
document.querySelector('#set-period-quotation').onclick = function() { setOrder(), loadCountQuo(), setReportExcel() }
startPeriodEl = document.querySelector('#start-date-quotation')
endPeriodEl = document.querySelector('#end-date-quotation')
startPeriodEl.value = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 7), 'ymd')
endPeriodEl.value = returnSelectedDateConvert(new Date(), 'ymd')
document.querySelector('#set-period-quotation').click()

// FUNCTION TO SET SALES --ir
function setOrder() {
  statOrder = document.querySelectorAll('.status-opt-quotation.active').length > 0 ? document.querySelector('.status-opt-quotation.active').getAttribute('data-value') : '';
  startPeriodOrder = document.querySelector('#start-date-quotation').value;
  endPeriodOrder = document.querySelector('#end-date-quotation').value;
  orderLists = '';
  loadData('loadSalesHeader', { startPeriod: startPeriodOrder, endPeriod: endPeriodOrder, delivery: "yes", statusOrder: "po" })
    .then(function(newData) {
      orderLists = newData.data;
      countQuotation = {
        completed: 0,
        delivery: 0,
      };
      console.log('orderLists', orderLists);
      noOrder = 0;
    })
    .then(() => {
      openLoader();
      tableOrderBody.innerHTML = ``;
      $('#table-order').DataTable().clear().destroy();
      document.querySelector('#table-order-section').style.display = 'none';
      document.querySelector('#quotation-lists-no-data').style.display = 'grid';
      noOrder = 0;
    })
    .then(() => {
      if (Object.keys(orderLists).length > 0) {
        document.querySelector('#table-order-section').style.display = 'grid';
        document.querySelector('#quotation-lists-no-data').style.display = 'none';
      }
      document.querySelectorAll('.opt-drawing-id-print').forEach(cb => { cb.innerHTML = `<option value="0">-- Select Drawing ID --</option>` });
      //NEW METHOD
      newRow = ``
      for (key in orderLists) {
        noOrder++;
        statusQuotationValue = orderLists[key]['status_order'];
        jobNumber = orderLists[key]['job_number'];
        drawingId = orderLists[key]['drawing_id'];
        customerName = orderLists[key]['customer_name'];
        countQuotation[statusQuotationValue] += 1;
        if (statOrder && statOrder != statusQuotationValue) continue;

        //NEW METHOD
        newRow += `<tr data-drawing="${orderLists[key].drawing_id}" data-job-number="${orderLists[key].job_number}">`;

        //OLD METHOD
        // tableOrderBody.innerHTML = `<tr data-drawing="${orderLists[key].drawing_id}" data-job-number="${orderLists[key].job_number}"></tr>` + tableOrderBody.innerHTML;
        // tableOrderBody.querySelector('tr:first-child').innerHTML += setTemplateCols(tablesColumn["table-order"]);

        document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
          cb.innerHTML += `<option value="${drawingId}">${drawingId}</option>`;
          setPluginSelect2(document.getElementById(cb.id));
        });

        for (keyValue in orderLists[key]) {
          value = orderLists[key][keyValue];

          if (keyValue == "no") value = noOrder;
          text = value;
          if (keyValue == "action" || keyValue == "view") value = keyValue;

          if (keyValue.includes('total') || keyValue.includes('kurs_rate')) {
            if (keyValue == 'total_kurs') {
              value = parseFloat(orderLists[key]['total'] / orderLists[key]['kurs_rate']).toFixed(2);
              text = `${thousandFormat(value, true, newestKursList[orderLists[key]['kurs']]['country_curr_symbol'])}`;
            } else text = `${thousandFormat(value, true)}`;
          }

          if (keyValue == "product_type") {
            text = `${value}`;
          }

          if (keyValue == "treatment") {
            text = `( ${value} ) ${orderLists[key]['special_treatment']}`;
          }

          if (keyValue.includes('date')) {
            value = value.split('T')[0];
            text = value.replaceAll("-", "/");
            if (value == "0001-01-01" && keyValue == "delivery_date") text = "Not Set Yet";
          }

          if (keyValue == "status_order") text = `<button class="status-col-quotation ${value}" value="${value}">${firstUppercase(value)}</button>`;
          if (keyValue == "qty") text = thousandFormat(value);
          if (keyValue == "price" || keyValue == "amount") text = thousandFormat(value);

          //NEW METHOD
          newRow += '<td class="col-' + keyValue + '" data-' + keyValue + '="' + value + '">'+ text +'</td>'
          
          //OLD METHOD
          // tableOrderBody.querySelector('tr:first-child .col-' + keyValue).setAttribute('data-' + keyValue, value);
          // tableOrderBody.querySelector('tr:first-child .col-' + keyValue).innerHTML += text;
        }
        newRow += '</tr>'
      }
      tableOrderBody.innerHTML += newRow
    }).then(() => {
      closeLoader();
      hideColumns(tableOrder, ['action','delivery_date','quo_no']);
      disabledDownload = false;
      if (!checkPrivileged('print', 'sales_order', true)) disabledDownload = true;
      setBasicDataTablePlugin($('#table-order'), false, -1, disabledDownload);
      for (const statusQuotation in countQuotation) {
        textStatusBox = `Sales Order`;
        if (statusQuotation == "delivery") textStatusBox = `Quotation`;
        document.querySelector(`.status-opt-quotation[data-value="${statusQuotation}"]`).innerHTML = `${textStatusBox} : <b>${countQuotation[statusQuotation]}</b>`;
      }

      document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
        setPluginSelect2($(`#${$(this).attr('id')}`));
      });
    });
}

tableReportQuo = document.querySelector('#table-print-excel-po')
tableReportQuoHead = tableReportQuo.querySelector('thead')
tableReportQuoBody = tableReportQuo.querySelector('tbody')

function setReportExcel() {
  var startPeriodOrder = document.querySelector('#start-date-quotation').value;
  var endPeriodOrder = document.querySelector('#end-date-quotation').value;
  var quotationLists = '';

  loadData('loadPrintExcelPo', { startPeriod: startPeriodOrder, endPeriod: endPeriodOrder, delivery: "yes" }).then(function (newData) {
    quotationLists = newData.data;
    console.log('quotationLists:', quotationLists);

    return Promise.resolve();
  }).then(() => {
    openLoader();
    tableReportQuoBody.innerHTML = ``;
    $('#table-print-excel-po').DataTable().clear().destroy();
    document.querySelector('#table-print-excel-po-section').style.display = 'none'

    return Promise.resolve();
  }).then(() => {
    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
      cb.innerHTML = `<option value="0">-- Select Drawing ID --</option>`;
    });

    console.log
    for (var key in quotationLists) {
      var newRow = document.createElement('tr');
      for (var keyValue in quotationLists[key]) {
        var value = quotationLists[key][keyValue];
        var cell = document.createElement('td');
        cell.className = 'col-' + keyValue;
        cell.setAttribute('data-' + keyValue, value);
        cell.innerHTML = value;
        newRow.appendChild(cell);
      }
      tableReportQuoBody.appendChild(newRow);
    }

    return Promise.resolve();
  }).then(() => {
    closeLoader();
    var tableReportQuo = $('#table-print-excel-po');
    hideColumns(tableReportQuo, []);
    var disabledDownload = false;
    if (!checkPrivileged('print', 'sales_order', true)) disabledDownload = true;
    setBasicDataTablePlugin(tableReportQuo, false, -1, disabledDownload);

    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
      setPluginSelect2($(`#${$(cb).attr('id')}`));
    });

    // Call the Excel export function
    document.querySelector('#export-report-quotation').disabled = false;

    return Promise.resolve();
  });
}

// BUTTON ACT FOR COMPLETED OR SET DELIVERY DATE --ir
document.querySelectorAll('.quotation-delivery-act').forEach(button => {
  button.onclick = function() {
    selectedRow = tableOrder.querySelectorAll('tr.selected')
    if(selectedRow.length < 1) {
      Swal.fire({
        title: 'Hold on!',
        text: 'Please select product order first !',
        icon: 'info',
      })
      return
    }
    selectedRow = tableOrder.querySelector('tr.selected')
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
  selectedRow = tableOrder.querySelector('tr.selected')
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

function updatequotation(act) {
  if (!checkPrivileged('update', 'quotation')) return false;

  let QuoName = document.querySelector("#modal-adm-doc #adm-title").value;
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
  let QuoKurs = document.querySelector("#modal-adm-doc #adm-company-kurs").value;
  let QuoKursRate = newestKursList[QuoKurs]['kurs_after'];
  let QuoSubTtl = document.querySelector("#modal-adm-doc .quo-product-sub-amount-preview").getAttribute('data-value');
  let QuoPphValue = document.querySelector("#modal-adm-doc .adm-pph-text-value").getAttribute('data-value');
  let QuoPpnValue = document.querySelector("#modal-adm-doc .adm-ppn-text-value").getAttribute('data-value');
  let QuoTtl = document.querySelector("#modal-adm-doc .quo-product-total-amount-preview").getAttribute('data-value');
  let QuoTitle = document.querySelector("#modal-adm-doc .adm-title-product-quo-text").innerText;
  let QuoEstimate = document.querySelector("#modal-adm-doc .adm-delivery-quo-text").innerText;
  let QuoEmail = document.querySelector("#modal-adm-doc .adm-email-quo-text").innerText;

  QuoSubTtl = parseFloat(QuoSubTtl * QuoKursRate).toFixed(2)
  QuoPphValue = parseFloat(QuoPphValue * QuoKursRate).toFixed(2)
  QuoPpnValue = parseFloat(QuoPpnValue * QuoKursRate).toFixed(2)
  QuoTtl = parseFloat(QuoTtl * QuoKursRate).toFixed(2)

  // Mengumpulkan data produk
  let products = [];
  document.querySelectorAll('#product-lists-quo-preview .prod-quo-box-preview-row').forEach((productBox) => {
    let product = {
      ProductDesc: productBox.querySelector('.quo-product-name-preview').innerText,
      ProductSize: productBox.querySelector('.quo-product-size-preview').innerText,
      ProductMat: productBox.querySelector('.quo-product-material-preview').innerText,
      ProductQty: productBox.querySelector('.quo-product-qty-preview').innerText,
      ProductPrice: productBox.querySelector('.quo-product-price-preview').getAttribute('data-value'),
      ProductAmount: productBox.querySelector('.quo-product-amount-preview').getAttribute('data-value'),
    };
    products.push(product);
  });

  console.log(QuoName, '-', CompanyName, '-', QuoUp, '-', QuoCc, '-', CustTelp, '-', CustFax, '-', QuoNo, '-', QuoRev, '-', QuoDate, '-', QuoDue, '-', QuoPosApprov, '-', QuoApprov, '-', QuoPosCheck, '-', QuoCheck, '-', QuoPosMade, '-', QuoMade, '-', products, '-', ProductNote, '-', QuoPph, '-', QuoPpn, '-', QuoSubTtl, '-', QuoPphValue, '-', QuoPpnValue, '-', QuoTtl, '-',QuoTitle, '-', QuoEstimate, '-', QuoEmail);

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
    html: `Are you sure to ${act} this Quotation? <br><br>` + infoSwal,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: `${iconSwal} Yes, ${act} this!`,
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
            quo_name: QuoName,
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
            products: products,
            quo_title: QuoTitle,
            quo_estimate: QuoEstimate,
            quo_email: QuoEmail,
          }),
          beforeSend: function () {
            openLoader();
          },
          success: function (data) {
            if (data === "success") {
              Swal.fire({
                title: '<strong>Success</strong>',
                icon: 'success',
                html: `Successfully ${act} this Quotation! <br><br>` + infoSwal
              });
            } else {
              Swal.fire({
                title: '<strong>Hold on!</strong>',
                icon: 'warning',
                html: `Failed to ${act} this Quotation! <br><br>` + infoSwal
              });
            }
          },
          complete: function () {
            closeLoader();
            closeModal();
            setOrder();
            loadCountQuo();
          }
        });
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this Quotation! <br><br>` + infoSwal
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
  orderLists = newData.data
  dataDetail = orderLists[quoNo].details,
  console.log('orderLists', orderLists)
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
    "adm-company-name": orderLists[quoNo].customer_name,
    "adm-company-telp": orderLists[quoNo].customer_telp,
    "adm-company-fax": orderLists[quoNo].customer_fax,
    "adm-up-quo-text": orderLists[quoNo].quo_up,
    "adm-quo-no-text": quoNo,
    "adm-quo-rev-text": orderLists[quoNo].quotation_rev,
    "adm-note-quo-text": orderLists[quoNo].quo_noted,
    "adm-quo-date-text": orderLists[quoNo].quotation_date,
    "adm-quo-due-text": orderLists[quoNo].quotation_due,
    "adm-ppn-text-value": `SVAT(${orderLists[quoNo].quo_ppn})%`,
    "adm-pph-text-value": `PPH(${orderLists[quoNo].quo_pph})%`,
    "quo-product-sub-amount-preview": orderLists[quoNo].quo_sub_tll,
    "quo-product-total-amount-preview": orderLists[quoNo].quo_ttl,
    "adm-approve-quo-text": orderLists[quoNo].quo_approv,
    "adm-approve-pos-quo-text": orderLists[quoNo].quo_approv_pos,
    "adm-check-quo-text": orderLists[quoNo].quo_check,
    "adm-check-pos-quo-text": orderLists[quoNo].quo_check_pos,
    "adm-check-quo-text": orderLists[quoNo].quo_check,
    "adm-check-pos-quo-text": orderLists[quoNo].quo_check_pos,
    "adm-made-quo-text": orderLists[quoNo].quo_made,
    "adm-made-pos-quo-text": orderLists[quoNo].quo_made_pos,
  }]

  printValue.forEach(data => {
    for (let key in data) {
      console.log(`${key}: ${data[key]}`);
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

tableDetail = document.querySelector('#table-order-detail')
tableDetailHead = tableDetail.querySelector('thead')
tableDetailBody = tableDetail.querySelector('tbody')

function viewDetailOrder(el, act){
  buttons = document.querySelectorAll('#table-order .col-view .button-set')
  detailSection = document.getElementById('table-order-detail-section')
  if (el.classList.contains('active')) {
    buttons.forEach(btn => {
      btn.classList.remove('active')
    })
    detailSection.classList.remove('active')
  } else {
    buttons.forEach(btn => {
      btn.classList.remove('active')
    })
    detailSection.classList.remove('active')
    el.classList.add('active');
    detailSection.classList.add('active')
  }
  
  loadData('loadOrderDetail', {quo_no: el.getAttribute('data-quo_no'), quo_id: el.getAttribute('data-quo_id'), po_no: el.getAttribute('data-po_no')}).then(function(newData) {
    detailLists = newData.data
  }).then(() => {
    openLoader()
    tableDetailBody.innerHTML = ``
    $('#table-order-detail').DataTable().clear().destroy()
  }).then(() => {
    for (key in detailLists) {
      tableDetailBody.innerHTML += `<tr data-detail="${detailLists[key].customer_id}"></tr>`
      tableDetailBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-order-detail"])
      for (keyValue in detailLists[key]) {
        // console.log(keyValue)
        value = detailLists[key][keyValue]
        text = firstUppercase(value)
        if (keyValue == "price"){
          value = value.split('.')
          text = thousandFormat(value[0])
          text = text.replace('.',',')
        }
        tableDetailBody.querySelector('tr:last-child .col-' + keyValue).setAttribute('data-' + keyValue, value)
        tableDetailBody.querySelector('tr:last-child .col-' + keyValue).innerHTML += text 
      }
    }
  }).then(() => {
    closeLoader()
    hideColumns(tableDetail, ['id', 'job_number'])
    disabledDownload = false
    if(!checkPrivileged('print', 'sales_order', true)) disabledDownload = true 
    setBasicDataTablePlugin($('#table-order-detail'), false, 10, disabledDownload)
  })
}

async function setStatusQuotation(el, act) {
  const quo_no = el.getAttribute('data-quo_no');
  const quo_id = el.getAttribute('data-quo_id');

  QuoNo = quo_no

  var formData = new FormData();
  formData.append('quo_no', quo_no);
  formData.append('quo_id', quo_id);

  $.ajax({
    url: '/approveQuo',
    type: 'POST',
    data: formData,
    processData: false,
    contentType: false,
    success: function(data) {
      console.log('Data:', data);
      var quo_noResponse = data.quo_no;
      console.log('idStock:', quo_noResponse);

      if(data.message == 'Test') {
        Swal.fire(
          'Failed!',
          data.message,
          'error'
        );
      } else {
        Swal.fire(
          'Success!',
          'Berhasil di Approved!',
          'success'
        );
      }
    },
    error: function(error) {
      console.error('Error:', error);
      Swal.fire(
        'Error!',
        'Network response was not ok',
        'error'
      );
    }
  });
}

function loadCountQuo() {
  const startPeriodOrder = document.querySelector('#start-date-quotation').value;
  const endPeriodOrder = document.querySelector('#end-date-quotation').value;

  const data = new URLSearchParams();
  data.append('startPeriod', startPeriodOrder);
  data.append('endPeriod', endPeriodOrder);

  fetch('countSalesOrder', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: data.toString(),
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then(data => {
      console.log(data); 
      const CountSumAll = formatNumber(data.count_sum); 
      const CountSumApproved = formatNumber(data.count_amount); 
      const CountSumRevisionOpen = formatNumber(data.count_remaining);
      console.log(data); 
      
      document.getElementById('count-sum-all').textContent = `Rp ${CountSumAll}`;
      document.getElementById('count-sum-approved').textContent = `${CountSumRevisionOpen}`;
      document.getElementById('count-sum-revision-open').textContent = `${CountSumApproved}`;
    })
    .catch(error => {
      console.error('Error:', error);
    });
}

// FORMAT NUMBER --repi
function ExcelReportSales(el, tableName) {
  var startPeriodEl = document.querySelector('#start-date-quotation');
  var endPeriodEl = document.querySelector('#end-date-quotation');
  var startDate = startPeriodEl.value;
  var endDate = endPeriodEl.value;
  var formattedStartDate = formatDate(startDate);
  var formattedEndDate = formatDate(endDate);

  var tableContent = $("#" + tableName).clone();
  var wrapTablePrint = $('#wrap-tabel-print table');
  var tableTbody = wrapTablePrint.find('tbody');
  var tableThead = wrapTablePrint.find('thead');
  var printType = $(el).attr('value');
  
  wrapTablePrint.find('thead, tbody').empty();
  wrapTablePrint.find('thead').append(`
    <tr>
      <th class="styled-header">No</th>
      <th class="styled-header">Order Date</th>
      <th class="styled-header">Job Number</th>
      <th class="styled-header">Customer Code</th>
      <th class="styled-header">Customer Name</th>
      <th class="styled-header">Product Name</th>
      <th colspan="4" class="styled-header">Size</th>
      <th class="styled-header">QTY</th>
      <th class="styled-header">Unit Price</th>
      <th class="styled-header">Price</th>
      <th class="styled-header">Due date</th>
      <th class="styled-header">Type</th>
      <th class="styled-header">Po Number</th>
    </tr>
  `);

  tableProdDetailTbody = document.querySelector('#table-print-excel-po tbody')
  wrapTabelPrintTbody = document.querySelector('#wrap-tabel-print table tbody')

  tableProdDetailTbody.querySelectorAll('tr').forEach(element => {
    wrapTabelPrintTbody.innerHTML += '<tr></tr>'
    newRow = wrapTabelPrintTbody.querySelector('tr:last-child')
    element.querySelectorAll('td').forEach(td => {
      valColl = td.textContent

      if (td.classList.contains('col-unit_price') || td.classList.contains('col-price')) {
        valColl = thousandFormat(valColl)
      }

      if (valColl == '-') {
        valColl = ' '
      }

      newRow.innerHTML += `<td class="${td.className}">${valColl}</td>`
      
      if (td.classList.contains('col-size_length')) {
        newRow.innerHTML += '<th style="width: 30px;">X</th>'
      }
      if (td.classList.contains('col-size_wide')) {
        newRow.innerHTML += '<th style="width: 50px;">mm</th>'
      }
    })
  })

  wrapTablePrint.find('.head-action, .col-action, .head-view, .col-view, .head-quo_id, .col-quo_id').remove();

  if (printType == 'quotation-all') {
    // SET HEADE DETAIL
    countSumAll = document.getElementById('count-sum-all').textContent
    countSumRevOpen = document.getElementById('count-sum-approved').textContent
    countSumApproved = document.getElementById('count-sum-revision-open').textContent

    tableThead.prepend('<tr><td class="no-border"></td></tr>');
    tableThead.prepend(`
      <tr>
        <td class="label-head" style="text-align:center;" colspan="3">Total Pengeluaran Po Bulan Ini</td>
        <td class="label-head" style="text-align:center;" colspan="5">Total Po Ongoing</td>
        <td class="label-head" style="text-align:center;" colspan="3">Total Po Bulan Ini</td>
      </tr>
      <tr>
        <td class="val-head" style="text-align:center;" colspan="3">${countSumAll}</td>
        <td class="val-head" style="text-align:center;" colspan="3">${countSumRevOpen}</td>
        <td class="val-head" style="text-align:center;" colspan="5">${countSumApproved}</td>
      </tr>
    `);

    tableThead.prepend('<tr><td class="no-border"></td></tr>');
    tableThead.prepend(`<tr><td class="no-border title-head-tb" colspan="7">Report PO ${formattedStartDate} - ${formattedEndDate}</td></tr>`);
  }

  tableThead.find('.col-date').each(function () {
    $(this).html(`<span>${$(this).text()}</span><span style="color:#252525;">.</span>`);
  });

  tableTbody.find('td').css({
    "vertical-align": "left",
    "font-size": "16px",
    "text-align": "left"
  });
  tableThead.find('.title[data-col="title-key"]').css({
    "width": "70px"
  });
  tableThead.find('.quotation-box-1 th, .label-head').css({
    "color": "white",
    "background": "#3464ad"
  });
  tableTbody.find('.col-center, .col-size_wide, .col-size_length').css({
    "text-align": "center"
  });
  tableTbody.find('.col-size_wide, .col-size_length').css({
    "width": "50px"
  });
  tableTbody.find('.col-qty').css({
    "width": "60px",
    "text-align": "center"
  });
  tableTbody.find('.col-unit_price, .col-price').css({
    "width": "150px",
    "text-align": "right"
  });
  tableTbody.find('.col-description_result, .col-result,.col-process_date').css({
    "width": "130px",
  });
  tableThead.find('.quotation-box-2 th, .val-head').css({
    "background": "#ebf1fa"
  });
  tableThead.find('.title-head-tb').css({
    "font-size": "25px",
    "font-weight": "bold"
  });
  tableTbody.find('td:empty').css({
    "border": "1px solid #ccc"
  });
  wrapTablePrint.find('.even td').css({
    "background": "#ced4d9"
  });
  wrapTablePrint.find('.title-col').css({
    "background": "white"
  });
  wrapTablePrint.find('.no-border').css('border', '0');
  wrapTablePrint.find('.styled-header').css({
    "color": "white",
    "background": "black",
    "border": "none",
    "text-align": "center"
  });
  wrapTablePrint.find('.price-quo').css({
    "display": "grid",
    "grid-template-columns": "30px 1fr",
  });

  var textNameFile = printType === 'sales-detail'
    ? 'Report Po ' + tableContent.find('.head-priod').text()
    : 'Report Po ' + tableContent.find('.head-priod').text();

  exportToExcel(wrapTablePrint.attr('id'), textNameFile);
}

function formatDate(dateString) {
  var date = new Date(dateString);
  var day = ("0" + date.getDate()).slice(-2); // Menambahkan nol di depan angka hari jika perlu
  var month = ("0" + (date.getMonth() + 1)).slice(-2); // Menambahkan nol di depan angka bulan jika perlu
  var year = date.getFullYear();
  return day + '/' + month + '/' + year;
}
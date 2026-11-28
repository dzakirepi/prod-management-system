$(document).ready(function () {
  $("#modal-close-set-adm-doc").on("click", function () {
    $('#modal-adm-doc').removeClass('show')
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
setTables = ['table-quotation', 'table-quotation-detail', 'table-print-excel']
for (table of setTables) {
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
    <option value="${newestKursList[key]['kurs']}">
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
    document.querySelectorAll('.adm-header-section').forEach(element => { element.classList.remove('active') })
    document.querySelectorAll('.adm-header-section').forEach(element => { element.classList.add('hide') })
    element.closest('.adm-header-section').classList.add('active')
    element.closest('.adm-header-section').classList.remove('hide')
    valAdmBtn = element.getAttribute('data-adm')
    console.log('valAdmBtn', valAdmBtn)
    if (valAdmBtn == 'quotation'){
      productListCount = document.querySelectorAll('#product-quotation-lists .product-quotation-box').length
      if (productListCount < 1){
        console.log('productListCount', productListCount)
        for (let index = 0; index < 5; index++) {
          document.querySelector('#add-product-quotation').onclick()
        }

      }
    }
  }
})

// OPEN MODAL QUOTATION --ir
function openAddDocAdm(act, quo_id) {
  admOptList.querySelector('button:first-of-type').click()
  openModal(modals[1])
  document.querySelector('.adm-header-section[data-adm="quotation"] .adm-header-button').onclick()
  document.getElementById('adm-field-section').setAttribute('act', act)
  document.querySelector('#adm-company').onchange()
  modalAdmAdd.setAttribute('data-act', act)
  modalAdmAdd.querySelectorAll('input, select, textarea').forEach(element => {
    element.value = ''
  })
  modalAdmAdd.querySelector('#set-adm-doc-button').setAttribute('onclick', "updateQuotation('add')")
  modalAdmAdd.querySelector('#set-adm-doc-button').innerHTML = `<i class="fa fa-upload"></i> Add Quotation`

  // Set Defoult Value
  quoDate = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 0), 'ymd')
  quoDueDate = returnSelectedDateConvert(new Date().setDate(new Date().getDate() + 14), 'ymd')
  dateDaily = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 1), 'ymd').split('-')

  quoValueDefoult = [{
    "adm-quo-date": quoDate,
    "adm-quo-due": quoDueDate,
    "adm-cc-quo": 'Purchase Dept.',
    "adm-quo-rev": 0,
    "adm-pph": 0,
    "adm-ppn": 11,
    "adm-discount-quo": 0,
    "adm-email-quo": '-',
    "adm-up-quo": '-',
    "adm-made-quo": 'Nanda Rido',
    "adm-made-pos-quo": 'Staff',
    "adm-check-quo": 'Ahmad Faridudin',
    "adm-check-pos-quo": 'Assistant Manager',
    "adm-approve-quo": 'Choji Maeda',
    "adm-approve-pos-quo": 'Director',
    "adm-note-quo": '-',
    "adm-title-product-quo": '-',
    "adm-delivery-quo": '2 Weeks',
  }]

  quoValueDefoult.forEach(data => {
    for (let key in data) {
      const element = document.getElementById(key);
      if (element) {
        element.value = data[key];
      }
    }
  });
  document.querySelectorAll('.quo-no-format').forEach(element => {
    element.innerHTML = `/MKT-CPPI/${getRomanNumeral(+dateDaily[1])}/${dateDaily[0]}`
  })

  if (act == "revision") {
    modalAdmAdd.querySelector('#set-adm-doc-button').innerHTML = `<i class="fa fa-upload"></i> Revision`
    modalAdmAdd.querySelector('#set-adm-doc-button').setAttribute('onclick', `updateQuotation('${act}', '${quo_id}')`)
  }
  if (act == "reorder" || act == "revision") {
    document.querySelectorAll('.quo-no-format').forEach(element => {
      element.style.display = 'none'
    })
    }else{
      document.querySelectorAll('.quo-no-format').forEach(element => {
        element.removeAttribute('style')
      })
    }

  modalAdmAdd.querySelector('#adm-company-kurs').value = `ID`

  productListQuoSection.innerHTML = `
    <section class="wrap-header-product-list">
      <span class="title-header title-action">ACTION</span>
      <span class="title-header title-action">NO</span>
      <span class="title-header title-product">PRODUCT NAME</span>
      <span class="title-header title-size">PRODUCT SIZE</span>
      <span class="title-header title-matrial">MATRIAL</span>
      <span class="title-header title-qtty">QTTY</span>
      <span class="title-header title-price">PRICE</span>
    </section>
  `
  productListPreview.innerHTML = ``
  productListQuoObj = []
}

admTypeSelected = ''
admOptList.querySelectorAll('button').forEach(element => {
  element.onclick = function () {
    setAndremoveClassActive(element, '.adm-doc-opt', '#add-adm-doc-opts')
    admTypeSelected = this.value

    admOptText.innerHTML = `${this.innerHTML} Document: `
    previewClone = document.querySelector(`#form-adm-${this.value}`)
    admPreviewClone = previewClone.cloneNode(true)
    admPreviewClone.setAttribute(`id`, `form-preview-adm-${this.value}`)
    admPreviewSection.innerHTML = ' '
    admPreviewSection.innerHTML = admPreviewClone.outerHTML
    // admFieldLists.setAttribute('data-adm', admTypeSelected)
  }
})
admOptList.querySelector('button:first-of-type').click()

placeholderFieldForm = {
  "adm-quo-date-text": "Set Quotation Date",
  "adm-quo-no-text": "Input",
  "adm-quo-due-text": "Set Quotation Due Date",
  "adm-quo-rev-text": "Input Quotation Revision",
  "adm-title-product-quo-text": "Input Title Quotation",
  "adm-up-quo-text": "Input Someone",
  "adm-cc-quo-text": "Input Someone",
  "adm-email-quo-text": "Input Email",
  "adm-delivery-quo-text": "Input Delivery Note",
  "adm-ppn-text": "Input PPN",
  "adm-pph-text": "Input PPH",
  "adm-discount-quo-text": "Input Discount",
  "adm-note-quo-text": "Input S&K",
  "adm-approve-quo-text": "Input Name",
  "adm-approve-pos-quo-text": "Input Position",
  "adm-check-quo-text": "Input Name",
  "adm-check-pos-quo-text": "Input Position",
  "adm-made-quo-text": "Input Name",
  "adm-made-pos-quo-text": "Input Position",
}

function handlerTriggerField(el, event) {
  idEl = el.getAttribute('id')
  fieldName = `${idEl}-text`
  valueField = el.value
  triggerFields = modalAdmAdd.querySelectorAll(`#form-preview-adm-${admTypeSelected} .${fieldName}`)

  if (fieldName.includes('ppn')) valueField = `PPN(${valueField})%`
  if (fieldName.includes('pph')) valueField = `PPH(${valueField})%`
  if (fieldName.includes('discount')) valueField = `Discount(${valueField})%`
  if (fieldName.includes('date') || fieldName.includes('due')) valueField = returnSelectedDateConvert(valueField, 'ymdText').split(", ")[1]

  // CALCULATE DATE BETWEEN QUOTATION DATA AND QUOTATION DUE DATE --ir
  if (fieldName.includes('quo-date') || fieldName.includes('quo-due')) {
    quoDateVal = document.querySelector('#adm-quo-date').value
    quoDueVal = document.querySelector('#adm-quo-due').value
    console.log("check", quoDateVal, quoDueVal)
    if (quoDateVal && quoDueVal) {
      offerDaysText = getYearMonthDayFromDays(parseInt(convertTimeToDate(quoDateVal, quoDueVal, "days")), true)
      document.querySelector('#adm-preview-section .offer-valid-quotation').innerHTML = offerDaysText
    }
  }

  // CALCULATE ALL SUB TOTAL AMOUNT, PPN, PPH AND TOTAL AMOUNT --ir
  if (fieldName.includes('ppn') || fieldName.includes('pph') || fieldName.includes('discount')) {
    kursValue = document.querySelector('#adm-company-kurs').value
    kursSymbol = ``
    if (kursValue != "ID") {
      kursSymbol = newestKursList[kursValue]['country_curr_symbol']
    }
    triggerFields.forEach(triggerField => {
      triggerField.setAttribute('data-value', el.value)
    })
    calcTotalProdQuo(kursValue, kursSymbol)
  }
  if (fieldName.includes('up')) valueField = valueField.replaceAll(',', ',</br>')

  triggerFields.forEach(triggerField => {
    triggerField.innerHTML = valueField
    triggerField.classList.remove('nothing')
    if (!el.value) {
      triggerField.classList.add('nothing')
      triggerField.innerHTML = placeholderFieldForm[fieldName]
    }
  })
}


modalAdmAdd.querySelectorAll('.trigger-field').forEach(element => {
  element.onchange = function () { 
    handlerTriggerField(this, 'onchange') 
    // updateProductPrices()
  }
  element.onkeyup = function () { 
    handlerTriggerField(this, 'onkeyup') 
    // updateProductPrices()
  }
})

document.querySelector('#add-quotation').addEventListener('click', function () {
  modalAdmAdd.querySelectorAll('.trigger-field').forEach(el => {
    handlerTriggerField(el)
  });
})

// LOAD CUSTOMER LISTS --ir
loadData('loadCustomer').done(function (newData) {
  customerLists = newData.data
  document.querySelector('#adm-company').innerHTML = `<option value="">-- Select Customer --</option>`
  for (const customer in customerLists) {
    document.querySelector('#adm-company').innerHTML += `<option value="${customer}">${customerLists[customer].customer_id} - ${customerLists[customer].customer_name}</option>`
  }
  console.log('customerLists', customerLists)
  setPluginSelect2($('#adm-company'))
})

// SET DETAIL ON SELECTED COMPANY --ir
document.querySelector('#adm-company').onchange = function () {
  // Code untuk mengatur tampilan preview
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).classList.remove('nothing');
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).classList.remove('nothing');
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).classList.remove('nothing');
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).classList.remove('nothing');
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-up-quo-text`).classList.remove('nothing');
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-email-quo-text`).classList.remove('nothing');

  if (!this.value) {
    // Code untuk menampilkan default preview jika tidak ada nilai yang dipilih
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).classList.add('nothing');
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).classList.add('nothing');
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).classList.add('nothing');
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).classList.add('nothing');
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-up-quo-text`).classList.add('nothing');
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).innerHTML = `Company Name`;
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).innerHTML = `Company Address`;
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).innerHTML = `Company Telp`;
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).innerHTML = `Company Fax`;
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-up-quo-text`).innerHTML = `Input Someone`;
    document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-email-quo-text`).innerHTML = `-`;
    return;
  }

  customerId = this.value;
  const customerDetail = customerLists[customerId];

  // Code untuk mengisi preview dengan detail pelanggan yang dipilih
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-name`).innerHTML = `${customerDetail.customer_name}`;
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-address`).innerHTML = `${customerDetail.customer_address}`;
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-telp`).innerHTML = `${customerDetail.customer_telp}`;
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-company-fax`).innerHTML = `${customerDetail.customer_telp}`;
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-up-quo-text`).innerHTML = `${customerDetail.customer_att}`;
  document.querySelector(`#form-preview-adm-${admTypeSelected} .adm-email-quo-text`).innerHTML = `${customerDetail.customer_email}`;

  // Code untuk mengisi kolom input "Up" secara otomatis dengan nilai dari kolom "Att" --repi
  document.querySelector('#adm-up-quo').value = customerDetail.customer_att;
  document.querySelector('#adm-email-quo').value = customerDetail.customer_email;
};

// SET AREA LISTS --ir
tableQuotation = document.querySelector('#table-quotation')
tableQuotationHead = tableQuotation.querySelector('thead')
tableQuotationBody = tableQuotation.querySelector('tbody')

// FILTER BY STATUS ORDER --ir
document.querySelector('#set-period-quotation').onclick = function () { setQuotation(); loadCountQuo(); setReportExcel();}
startPeriodEl = document.querySelector('#start-date-quotation')
endPeriodEl = document.querySelector('#end-date-quotation')
startPeriodEl.value = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 7), 'ymd')
endPeriodEl.value = returnSelectedDateConvert(new Date(), 'ymd')
document.querySelector('#set-period-quotation').click()


// Update function to set quotations
function setQuotation() {
  statOrder = document.querySelectorAll('.status-opt-quotation.active').length > 0 ? document.querySelector('.status-opt-quotation.active').getAttribute('data-value') : ''
  startPeriodOrder = document.querySelector('#start-date-quotation').value
  endPeriodOrder = document.querySelector('#end-date-quotation').value
  quotationLists = ''
  loadData('loadQuo', { startPeriod: startPeriodOrder, endPeriod: endPeriodOrder, delivery: "yes" }).then(function (newData) {
    quotationLists = newData.data
    countQuotation = {
      completed: 0,
      delivery: 0,
    };
    console.log('Sorted quotationLists:', quotationLists);
    noOrder = 0;
  }).then(() => {
    openLoader();
    tableQuotationBody.innerHTML = ``;
    $('#table-quotation').DataTable().clear().destroy();
    document.querySelector('#table-quotation-section').style.display = 'none';
    document.querySelector('#quotation-lists-no-data').style.display = 'grid';
    noOrder = 0;
  }).then(() => {
    if (quotationLists && Object.keys(quotationLists).length > 0) {
      document.querySelector('#table-quotation-section').style.display = 'grid';
      document.querySelector('#quotation-lists-no-data').style.display = 'none';
    }
    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => { cb.innerHTML = `<option value="0">-- Select Drawing ID --</option>` })
    // NEW METOD 2 
    newRow = ``
      for (key in quotationLists) {
        noOrder++
        statusQuotationValue = quotationLists[key]['status_order']
        jobNumber = quotationLists[key]['job_number']
        drawingId = quotationLists[key]['drawing_id']
        customerName = quotationLists[key]['customer_name']
        countQuotation[statusQuotationValue] += 1
        if (statOrder && statOrder != statusQuotationValue) continue
  
        // NEW METHOD 2
        newRow += `<tr data-status="${quotationLists[key].status}">`;
  
        // OLD METHOD
        // tableQuotationBody.innerHTML += `<tr data-status="${quotationLists[key].status}"></tr>`
        // tableQuotationBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-quotation"])
  
        document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
          cb.innerHTML += `<option value="${drawingId}">${drawingId}</option>`
          setPluginSelect2(document.getElementById(cb.id));
        })
  
        for (keyValue in quotationLists[key]) {
          value = quotationLists[key][keyValue]
  
          if (keyValue == "no") value = noOrder
          text = value
          if (keyValue == "action" || keyValue == "view") value = keyValue
  
          if (keyValue.includes('total') || keyValue.includes('kurs_rate')) {
            if (keyValue == 'total_kurs') {
              value = parseFloat(quotationLists[key]['total'] / quotationLists[key]['kurs_rate']).toFixed(2)
              text = `${thousandFormat(value, true, newestKursList[quotationLists[key]['kurs']]['country_curr_symbol'])}`
            }
            else text = `${thousandFormat(value, true)}`
          }
  
          if (keyValue == "product_type") {
            text = `${value}`
          }
  
          if (keyValue == "status") {
            text = `${quoStatusLists[value]}`
          }
  
          if (keyValue == "treatment") {
            text = `( ${value} ) ${quotationLists[key]['special_treatment']}`
          }
  
          if (keyValue.includes('date')) {
            value = value.split('T')[0]
            text = value.replaceAll("-", "/")
            if (value == "0001-01-01" && keyValue == "delivery_date") text = "Not Set Yet"
          }
  
          if (keyValue == "status_order") text = `<button class="status-col-quotation ${value}" value="${value}">${firstUppercase(value)}</button>`
          if (keyValue == "qty") text = thousandFormat(value)
          if (keyValue == "price" || keyValue == "amount") text = thousandFormat(value)
          
          // NEW METHOD --ir
          newRow += '<td class="col-' + keyValue + '" data-' + keyValue + '="' + value + '">'+ text +'</td>'
          
          // OLD
          // tableQuotationBody.querySelector('tr:last-child .col-' + keyValue).setAttribute('data-' + keyValue, value)
          // tableQuotationBody.querySelector('tr:last-child .col-' + keyValue).innerHTML += text
        }
        // NEW METHOD --ir
        newRow += `</tr>`
      }
    // NEW METHOD --ir
    tableQuotationBody.innerHTML += newRow
  }).then(() => {
    closeLoader()
    const tableElement = document.querySelector('#table-quotation');
    hideColumns(tableElement, ['quo_id','quo_date','quo_due_date','revision','kurs','kurs_rate','total_kurs','total','total_price','status'])
    disabledDownload = false
    if (!checkPrivileged('print', 'quotation', true)) disabledDownload = true
    setBasicDataTablePlugin($('#table-quotation'), false, -1, disabledDownload)
    for (const statusQuotation in countQuotation) {
      textStatusBox = `Sales Order`
      if (statusQuotation == "delivery") textStatusBox = `Quotation`
      document.querySelector(`.status-opt-quotation[data-value="${statusQuotation}"]`).innerHTML = `${textStatusBox} : <b>${countQuotation[statusQuotation]}</b>`
    }

    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
      setPluginSelect2($(`#${$(this).attr('id')}`));
    });
  });
}

tableReportQuo = document.querySelector('#table-print-excel')
tableReportQuoHead = tableReportQuo.querySelector('thead')
tableReportQuoBody = tableReportQuo.querySelector('tbody')

function setReportExcel() {
  var startPeriodOrder = document.querySelector('#start-date-quotation').value;
  var endPeriodOrder = document.querySelector('#end-date-quotation').value;
  var quotationLists = '';

  loadData('loadPrintExcel', { startPeriod: startPeriodOrder, endPeriod: endPeriodOrder, delivery: "yes" }).then(function (newData) {
    quotationLists = newData.data;
    console.log('quotationLists:', quotationLists);

    return Promise.resolve();
  }).then(() => {
    openLoader();
    tableReportQuoBody.innerHTML = ``;
    $('#table-print-excel').DataTable().clear().destroy();
    document.querySelector('#table-print-excel-section').style.display = 'none'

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
    var tableReportQuo = $('#table-print-excel');
    hideColumns(tableReportQuo, []);
    var disabledDownload = false;
    if (!checkPrivileged('print', 'quotation', true)) disabledDownload = true;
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
  button.onclick = function () {
    selectedRow = tableQuotation.querySelectorAll('tr.selected')
    if (selectedRow.length < 1) {
      console.log('Please select product order first !')
      return
    }
    selectedRow = tableQuotation.querySelector('tr.selected')
    deliveryDate = selectedRow.querySelector('.col-delivery_date').getAttribute('data-delivery_date')
    statusRow = selectedRow.querySelector('.status-col-quotation').value
    selectedAct = this.value

    if (selectedAct == "completed" && deliveryDate == "0001-01-01") {
      console.log('Delivery date on selected product order are not set yet!')
      return
    }

    if (statusRow == "completed") {
      console.log('Selected product order are completed!')
      return
    }

    updateProduct('update', true, selectedAct)
  }
})

// FUNCTION TO UPDATE PRODUCT ON SELECTED ORDER --ir
function updateProduct(act, proceed, statusProceed) {
  if (!checkPrivileged('update', 'quotation')) return false
  selectedRow = tableQuotation.querySelector('tr.selected')
  deliveryDate = document.querySelector('#delivery-quotation-date').value
  if (statusProceed == "completed") deliveryDate = selectedRow.querySelector('.col-delivery_date').getAttribute('data-delivery_date')
  jobNumber = selectedRow.querySelector('.col-job_number').getAttribute('data-job_number')
  drawingId = selectedRow.querySelector('.col-drawing_id').getAttribute('data-drawing_id')
  idDrawingOrder = selectedRow.querySelector('.col-id').getAttribute('data-id')
  customerName = selectedRow.querySelector('.col-customer_name').getAttribute('data-customer_name')
  productName = selectedRow.querySelector('.col-product_name').getAttribute('data-product_name')
  orderDate = selectedRow.querySelector('.col-order_date').getAttribute('data-order_date')
  poNo = selectedRow.querySelector('.col-po_no').getAttribute('data-po_no')
  dueDate = selectedRow.querySelector('.col-due_date').getAttribute('data-due_date')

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
    beforeSend: function () {
      openLoader()
    }, success: function (data) {
      if (data == "success") {
        console.log(`Successfully ${textSwal} selected product order!\n\n${infoSwal.replace(/<[^>]*>?/gm, '')}`);

        // UPDATE STATUS ORDER AND DELIVERY DATE --ir
        if (proceed) {
          selectedRow.querySelector(`.col-status_order`).setAttribute(`data-status_order`, statusProceed)
          selectedRow.querySelector(`.status-col-quotation`).value = statusProceed
          selectedRow.querySelector(`.status-col-quotation`).innerHTML = firstUppercase(statusProceed)
          selectedRow.querySelector(`.status-col-quotation`).classList.remove('delivery', 'completed')
          selectedRow.querySelector(`.status-col-quotation`).classList.add(statusProceed)
          if (statusProceed == "completed") {
            countQuotation['delivery'] = (parseInt(countQuotation['delivery']) - 1)
            countQuotation[statusProceed] = (parseInt(countQuotation[statusProceed]) + 1)
          } else {
            selectedRow.querySelector(`.col-delivery_date`).setAttribute(`data-delivery_date`, deliveryDate)
            selectedRow.querySelector(`.col-delivery_date`).innerHTML = returnSelectedDateConvert(deliveryDate, 'ymd').replaceAll('-', '/')
          }

          for (const statusOrder in countQuotation) {
            document.querySelector(`.status-opt-quotation[data-value="${statusOrder}"]`).innerHTML = `${firstUppercase(statusOrder)} : <b>${countQuotation[statusOrder]}</b>`
          }
        }
      } else {
        console.log(`Failed to update product on selected order!\n\n${infoSwal.replace(/<[^>]*>?/gm, '')}`);
      }
    }, complete: function () {
      closeLoader()
    }
  })
}


function updateQuotation(act, quo_id) {
  actQuo = act
  if (act == "revision") act = "update"
  if (act == "add") act = "insert"
  console.log(act, quo_id)
  if (!checkPrivileged(act, 'quotation')) return false;

  let QuoName = document.querySelector("#modal-adm-doc #adm-title").value;
  let CompanyId = document.querySelector("#modal-adm-doc #adm-company").value;
  let CompanyName = document.querySelector("#modal-adm-doc .adm-company-name").innerText;
  let QuoNo = document.querySelector("#modal-adm-doc .adm-quo-no-text").innerText;
  let QuoNoFormat = document.querySelector("#modal-adm-doc .quo-no-format").innerText;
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
  let inputQuo = QuoNo
  formType = document.getElementById('adm-field-section').getAttribute('act')
  if (formType === 'add') {
    inputQuo = QuoNo
    QuoNo += QuoNoFormat
  }
  
  QuoSubTtl = parseFloat(QuoSubTtl * QuoKursRate).toFixed(2)
  QuoDiscountTtl = parseFloat(QuoSubTtl * parseFloat(QuoDiscount / 100)).toFixed(2)
  QuoPphValue = parseFloat(QuoPphValue * QuoKursRate).toFixed(2)
  QuoPpnValue = parseFloat(QuoPpnValue * QuoKursRate).toFixed(2)
  QuoTtl = parseFloat(QuoTtl * QuoKursRate).toFixed(2)

  // Mengumpulkan data produk
  let products = [];
  document.querySelectorAll('#product-quotation-lists .product-quotation-box').forEach((productBox) => {
    ProductDesc = productBox.querySelector('.quo-product-name-field').value
    ProductSize = productBox.querySelector('#quo-product-field').value
    ProductSize2 = productBox.querySelector('#quo-product-wide-field').value
    ProductSizeX = productBox.querySelector('.quo-product-size-x-field').innerText
    ProductMat = productBox.querySelector('.quo-product-material-field').value
    ProductQty = productBox.querySelector('.quo-product-qty-field').value
    ProductPrice = productBox.querySelector('.quo-product-price-field').value
    ProductStatus = productBox.querySelector('.status-product').value
    let product = {
      ProductDesc: ProductDesc,
      ProductSize: ProductSize,
      ProductSize2: ProductSize2,
      ProductSizeX: ProductSizeX,
      ProductMat: ProductMat,
      ProductQty: ProductQty,
      ProductPrice: ProductPrice,
      ProductStatus: ProductStatus,
      ProductAmount: parseFloat(parseFloat(ProductPrice) * parseFloat(ProductQty)).toFixed(2),
    };
    products.push(product);
  });

  console.log(QuoName, '-', CompanyId,'-', CompanyName, '-', QuoUp, '-', QuoCc, '-', CustTelp, '-', CustFax, '-', QuoNo, '-', QuoRev, '-', QuoDate, '-', QuoDue, '-', QuoPosApprov, '-', QuoApprov, '-', QuoPosCheck, '-', QuoCheck, '-', QuoPosMade, '-', QuoMade, '-', products, '-', ProductNote, '-', QuoPph, '-', QuoPpn, '-', QuoSubTtl, '-', QuoPphValue, '-', QuoPpnValue, '-', QuoTtl);
  console.log(products)

  if (!QuoName || !CompanyName || !inputQuo) {
    console.log('Please input all fields')
    return false;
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
                console.log(`Successfully ${actQuo} this Quotation!`);
            } else {
                console.warn(`Failed to ${actQuo} this Quotation!`);
            }
        },
        complete: function () {
            closeLoader();
            closeModal();
            setQuotation();
        }
    });
}

// SET MATERIAL LISTS ON PRODUCT QUOTRATION --ir
for (const mat in materialLists) {
  if (materialLists[mat]['material'] === 'SKD61') {
    document.querySelector('.quo-product-material-field').innerHTML = `
      <option value="${mat}">${materialLists[mat]['material']}</option>
    `;
    break;
  }
}

for (const mat in materialLists) {
  if (materialLists[mat]['material'] !== 'SKD61') {
    document.querySelector('.quo-product-material-field').innerHTML += `
      <option value="${mat}">${materialLists[mat]['material']}</option>
    `;
  }
}


function updateProductPrices() {
  const productListQuoSection = document.querySelector('#product-quotation-lists');

  productListQuoSection.querySelectorAll('.quo-product-price-field').forEach(element => {
    triggerChangeFieldQuo(element)
  })

  const wrapCanvasPreview = document.querySelectorAll('#adm-preview-section .canvas-content');
  const canvasCount = wrapCanvasPreview.length;
}

document.querySelector('#adm-company-kurs').addEventListener('change', updateProductPrices);

// PLACEHOLDER FOR PRODUCT FIELDS --ir
productBoxList = document.querySelector('#product-quotation-template')
productListQuoSection = document.querySelector('#product-quotation-lists')
productPreList = document.querySelector('#product-quotation-field-preview')
productListPreview = document.querySelector('#adm-preview-section #product-lists-quo-preview')
document.querySelector('#add-product-quotation').onclick = function () {
  productListWrap = document.querySelectorAll('#adm-preview-section .canvas-content:last-child .product-list-quo-print')
  productListWrapLast = productListWrap[productListWrap.length - 1]
  canvasPrintFirst = document.querySelector('#adm-preview-section .canvas-content:first-child')
  canvasClone = canvasPrintFirst.cloneNode(true)
  currentHeight = productListWrapLast.offsetHeight
  productMaxHeight = 560
  footInfoHeight = 92
  footTtdHeight = 122
  ttlWrapPrint = productMaxHeight + footInfoHeight + footTtdHeight

  if (currentHeight > productMaxHeight) {
    document.querySelector('#adm-preview-section .wrap-print-content').appendChild(canvasClone)
    productListWrap = document.querySelectorAll('#adm-preview-section .canvas-content:last-child .wrap-tb-quotation-print')
    productListWrapLast = productListWrap[productListWrap.length - 1]
    productListWrapLast.querySelector('.product-list-quo-print').innerHTML = ''
  }

  // CLONE SECTION PRODUCT FIELD BOXES AND ON PREVIEW SECTION --ir
  cloneBoxProd = productBoxList.cloneNode(true)
  productListQuoSection.insertAdjacentHTML('beforeend', `<div class="product-quotation-box">`)
  lastProductQuo = productListQuoSection.querySelector('.product-quotation-box:last-child')
  lastProductQuo.innerHTML += cloneBoxProd.innerHTML

  productListWrap = document.querySelectorAll('#adm-preview-section .canvas-content:last-child .wrap-tb-quotation-print')
  productListWrapLast = productListWrap[productListWrap.length - 1]
  productListPreview = productListWrapLast.querySelector('.product-list-quo-print')

  cloneBoxProdPreview = productPreList.cloneNode(true)
  productListPreview.innerHTML += `<tr class="prod-quo-box-preview-row"></tr>`
  cloneBoxProdPreview.querySelectorAll('span').forEach(obj => {
    productListPreview.querySelector('.prod-quo-box-preview-row:last-child').innerHTML += `
      <td class="${obj.getAttribute('class')}" style="${obj.getAttribute('style')}"></td>
    `
  })

  quoMatrial = lastProductQuo.querySelector('.quo-product-material-field').value
  console.log('quoMatrial', quoMatrial)
  lastProductQuoPreview = productListPreview.querySelector('.prod-quo-box-preview-row:last-child')
  lastProductQuoPreview.removeAttribute('id')
  lastProductQuoPreview.querySelector('.quo-product-material-preview').innerHTML = quoMatrial


  // SET PAGE OF PAGE NO 
  wrapCanvasPreview = document.querySelectorAll('#adm-preview-section .canvas-content')
  canvasCount = wrapCanvasPreview.length
  wrapCanvasPreview.forEach((canvas, index) => {
    const pageNo = index + 1
    canvas.querySelector('.page-no').innerHTML = `Page ${pageNo} of ${wrapCanvasPreview.length}`
    canvas.querySelector('.product-lists-quo-preview').setAttribute('page-id', pageNo)
  });

  // SET ORDER PRODUCT ON BOX FIELDS AND PREVIEW --ir
  countProductQuo = productListQuoSection.querySelectorAll('.product-quotation-box').length
  lastProductQuo.setAttribute('data-order', parseInt(countProductQuo))
  lastProductQuo.querySelector('.no-box').innerHTML = `${parseInt(countProductQuo)}`
  lastProductQuoPreview.setAttribute('data-order', parseInt(countProductQuo))
  lastProductQuoPreview.querySelector('.quo-product-no-preview').innerHTML = `${parseInt(countProductQuo)}`


  // ONKEYUP FIELDS BOX AND DYNAMICALLY SET IN PREVIEW SECTION --ir
  lastProductQuo.querySelectorAll('input, textarea, select').forEach(element => {
    triggerChangeFieldQuo(element)
    updateProductPrices()
  })

  // TRIGGER FOR CANCEL SELECTED PRODUCT --repi
  document.querySelectorAll('.cancel-product').forEach(element => {
    element.onclick = function () {
        const noProduct = element.closest('.product-quotation-box').getAttribute('data-order');

        element.closest('.product-quotation-box').remove();
      document.querySelector(`#adm-preview-section .prod-quo-box-preview-row[data-order="${noProduct}"]`).remove();

        // REORDER PRODUCT ORDER --repi
        let noOrder = 1;
        document.querySelectorAll(`#form-preview-adm-quotation .prod-quo-box-preview-row`).forEach(previewRow => {
            previewRow.setAttribute('data-order', noOrder);
            previewRow.querySelector('.quo-product-no-preview').innerHTML = noOrder;

            const correspondingBox = productListQuoSection.querySelector(`.product-quotation-box[data-order="${noOrder}"]`);
            if (correspondingBox) {
                correspondingBox.setAttribute('data-order', noOrder);
                correspondingBox.querySelector('.no-box').innerHTML = `${noOrder}`;
            }

            noOrder++;
        });

        let orderCount = 1;
        document.querySelectorAll('.product-quotation-box').forEach(productBox => {
            productBox.setAttribute('data-order', orderCount);
            productBox.querySelector('.no-box').innerHTML = `${orderCount}`;
            orderCount++;
        });

        calcTotalProdQuo();

        document.querySelectorAll('#adm-preview-section .canvas-content').forEach((element, index) => {
            if (index !== 0) {
                const productRows = element.querySelectorAll('.product-list-quo-print tr');
                const wrapProduct = productRows.length;

                if (wrapProduct === 0) {
                    element.remove();
                }
            }
        });
      }
  });


  document.querySelectorAll('.status-product').forEach(button => {
    button.onclick = function () {
        console.log('click');
        if (button.value === "approve") {
            button.value = "rejected";
            button.title = "Rejected";
            button.classList.remove('approve');
            button.classList.add('rejected');
            button.innerHTML = '<i class="fa fa-times"></i>'; 
        } else {
            button.value = "approve";
            button.title = "Approve";
            button.classList.remove('rejected');
            button.classList.add('approve');
            button.innerHTML = '<i class="fa fa-check"></i>';
        }
    }
  });
}

// ONKEYUP FIELDS BOX AND DYNAMICALLY SET IN PREVIEW SECTION --ir
function triggerChangeFieldQuo(element) {
  let classField = element.getAttribute('class').replace('field', 'preview')
  let orderBox = element.closest('.product-quotation-box').getAttribute('data-order')
  if (!orderBox) return
  let valuePreview = element.value
  let valueField = element.value
  let selectedRowPreview = document.querySelector(`.prod-quo-box-preview-row[data-order="${orderBox}"]`)
  if (!selectedRowPreview) return
  let selectedFieldPreview = selectedRowPreview.querySelector(`.${classField}`)
  if (!selectedFieldPreview) return;
  let statusProduct = element.closest('.product-quotation-box').getAttribute('data-status')

  let kursValue = document.querySelector('#adm-company-kurs').value
  let kursSymbol = ``

  // SET VALUE PREVIEW --ir
  if (classField.includes('product-name')) {
    if (statusProduct == "rejected") valuePreview += ' (Rejected)'
  }

  // SET VALUE PREVIEW --ir
  if (classField.includes('price')) {
    if (kursValue != "ID") {
      valuePreview = parseFloat(valuePreview / newestKursList[kursValue]['kurs_after']).toFixed(2)
      valueField = parseFloat(valueField / newestKursList[kursValue]['kurs_after']).toFixed(2)
      kursSymbol = newestKursList[kursValue]['country_curr_symbol']
    }
    valuePreview = thousandFormat(valuePreview, true, kursSymbol)
  }

  if (classField === "quo-product-price-preview") {
    if (valuePreview.length > 0){
      let splitValues = valuePreview.split(' ')
      valuePreview = `<section class="price-quo"><span style="text-align:left;">${splitValues[0]}</span> <span style="text-align:right;">${splitValues[1]}</span></section>`
    }
  }

  if (classField.includes('size')) {
    let quoProductField = element.closest('.input-size-quo').querySelector('#quo-product-field').value.replace(/\s+/g, '')
    let quoProductWideField = element.closest('.input-size-quo').querySelector('#quo-product-wide-field').value.replace(/\s+/g, '')
    valuePreview = `Dia. ${quoProductField}x${quoProductWideField}`
  }
  selectedFieldPreview.innerHTML = valuePreview
  selectedFieldPreview.setAttribute('data-value', valueField)

  // IF KEYUP ON QTY AND PRICE FIELDS --ir
  if (classField.includes('price') || classField.includes('qty')) {
    let qtyBox = selectedRowPreview.querySelector('.quo-product-qty-preview').getAttribute('data-value')
    let priceBox = selectedRowPreview.querySelector('.quo-product-price-preview').getAttribute('data-value')
    if (!qtyBox) qtyBox = 1
    if (!priceBox) priceBox = 0
    let amountBox = parseFloat(parseFloat(priceBox) * parseInt(qtyBox)).toFixed(2)
    if (statusProduct == "rejected") amountBox = 0
    valuePrice = thousandFormat(amountBox, true, kursSymbol).split(' ')
    valuePrice = `<section class="price-quo"><span style="text-align:left;">${valuePrice[0]}</span> <span style="text-align:right;">${valuePrice[1]}</span> </section>`
    selectedRowPreview.querySelector('.quo-product-amount-preview').innerHTML = valuePrice
    selectedRowPreview.querySelector('.quo-product-amount-preview').setAttribute('data-value', amountBox)
    calcTotalProdQuo(kursValue, kursSymbol)
  }
}

// SET STATUS PRODUCT AND DYNAMICALLY SET THE AMOUNT AND STATUS PRODUCT TEXT BASED ON SELECTED OPTION --ir
function setStatusProduct(el) {
  if (button.value === "approve") {
    button.value = "rejected";
    button.title = "Rejected";
    button.classList.add('rejected');
    button.innerHTML = '<i class="fa fa-times"></i>'; 
} else {
    button.value = "approve";
    button.title = "Approve";
    button.classList.remove('rejected');
    button.innerHTML = '<i class="fa fa-check"></i>';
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
  if (kursValue != "ID") kursSymbol = newestKursList[kursValue]['country_curr_symbol']

  let subTotalAmount = 0
  let totalAmount = 0
  document.querySelectorAll('#adm-preview-section .quo-product-amount-preview').forEach(element => {
    subTotalAmount += parseFloat(element.getAttribute('data-value'))
  })
  subTotalAmount = parseFloat(subTotalAmount).toFixed(2)
  let subAmountFormat = thousandFormat(subTotalAmount, true, kursSymbol).split(' ')

  document.querySelectorAll('#adm-preview-section .quo-product-sub-amount-preview').forEach(element => {
    element.innerHTML = `<section class="price-quo"><span style="text-align:left;">${subAmountFormat[0]}</span> <span style="text-align:right;">${subAmountFormat[1]}</span> </section>`
    element.setAttribute('data-value', subTotalAmount)
  })

  let ppnValue = admPreviewSection.querySelector('.adm-ppn-text').getAttribute('data-value') || 0
  let pphValue = admPreviewSection.querySelector('.adm-pph-text').getAttribute('data-value') || 0
  let discountValue = admPreviewSection.querySelector('.adm-discount-quo-text').getAttribute('data-value') || 0

  discountValue = parseFloat(parseFloat(subTotalAmount) * (parseFloat(discountValue) / 100)).toFixed(2)//rubah posisi discount untuk perbaikan perhitungan
  amountaftdisc=parseFloat(parseFloat(subTotalAmount))-(parseFloat(discountValue)).toFixed(2)//tambah variable penampung
  ppnValue = parseFloat(parseFloat(amountaftdisc) * (parseFloat(ppnValue) / 100)).toFixed(2)
  pphValue = parseFloat(parseFloat(amountaftdisc) * (parseFloat(pphValue) / 100)).toFixed(2)//rubah perhitungan pph
  totalAmount = parseFloat(parseFloat(amountaftdisc) + parseFloat(ppnValue) - parseFloat(pphValue)).toFixed(2)//rubah rumus perhitungan

  let ppnValFormat = thousandFormat(ppnValue, true, kursSymbol).split(' ')
  let pphValFormat = thousandFormat(pphValue, true, kursSymbol).split(' ')
  let discountValFormat = thousandFormat(discountValue, true, kursSymbol).split(' ')
  let amountValFormat = thousandFormat(totalAmount, true, kursSymbol).split(' ')

  document.querySelectorAll('#adm-preview-section .adm-ppn-text-value').forEach(element => {
    element.innerHTML = `<section class="price-quo"><span style="text-align:left;">${ppnValFormat[0]}</span> <span style="text-align:right;">${ppnValFormat[1]}</span> </section>`
    element.setAttribute('data-value', ppnValue)
  })

  document.querySelectorAll('#adm-preview-section .adm-pph-text-value').forEach(element => {
    element.innerHTML = `<section class="price-quo"><span style="text-align:left;">${pphValFormat[0]}</span> <span style="text-align:right;">${pphValFormat[1]}</span> </section>`
    element.setAttribute('data-value', pphValue)
  })

  document.querySelectorAll('#adm-preview-section .adm-discount-text-value').forEach(element => {
    element.innerHTML = `<section class="price-quo"><span style="text-align:left;">${discountValFormat[0]}</span> <span style="text-align:right;">${discountValFormat[1]}</span> </section>`
    element.setAttribute('data-value', discountValue)
  })

  document.querySelectorAll('#adm-preview-section .quo-product-total-amount-preview').forEach(element => {
    element.innerHTML = `<section class="price-quo"><span style="text-align:left;">${amountValFormat[0]}</span> <span style="text-align:right;">${amountValFormat[1]}</span> </section>`
    element.setAttribute('data-value', totalAmount)
  })
}


async function generateHtmlToPdf(el, boxId) {
  openLoader()
  elWrapId = document.getElementById(boxId)
  wrapId = boxId

  $('.content-wrap .row-plugin').remove();
  $('.content-wrap').append(`
    <div class="row-plugin">
      <script src="../../assets/plugins/html2canvas/html2canvas-1-4-1.min.js"></script>
      <script src="../../assets/plugins/jspdf/jspdf-2-5-1.umd.min.js"></script>
    </div>
  `)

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
    wrapPrintTemp.find('.quo-no-format').remove()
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

    wrapPrintTemp.find('td,th').css({
      "background": "white",
    })
    wrapPrintTemp.find('.canvas-content:last-child .wrap-ttd-print').css({
      "display": "table",
    })
    wrapPrintTemp.find('.canvas-content:last-child .header-info').css({
      "display": "table-footer-group",
    })
    wrapPrintTemp.find('.canvas-content:last-child .note-quo-print').css({
      "display": "table-row-group",
    })
    wrapPrintTemp.find('.canvas-content .price-quo').css({
      "display": "grid",
      "grid-template-columns": "30px 1fr",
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
function viewDetailProduct(el, act) {
  buttons = document.querySelectorAll('#table-quotation .col-action .view-btn')
  detailSection = document.getElementById('table-quotation-detail-section')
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

  loadData('loadQuotationDetail', { quo_no: el.getAttribute('data-quo_no'), quo_id: el.getAttribute('data-quo_id') }).then(function (newData) {
    detailLists = newData.data
  }).then(() => {
    openLoader()
    tableDetailBody.innerHTML = ``
    $('#table-quotation-detail').DataTable().clear().destroy()
  }).then(() => {
    for (key in detailLists) {
      tableDetailBody.innerHTML += `<tr data-detail="${detailLists[key].customer_id}"></tr>`
      tableDetailBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-quotation-detail"])
      kurs = detailLists[key]['kurs']
      kurs_rate = detailLists[key]['kurs_rate']
      kursSymbol = newestKursList[kurs].country_curr_symbol
      for (keyValue in detailLists[key]) {
        value = detailLists[key][keyValue]
        text = firstUppercase(value)
        if (keyValue.includes('price')) text = thousandFormat(text, true)
        tableDetailBody.querySelector('tr:last-child .col-' + keyValue).setAttribute('data-' + keyValue, value)
        tableDetailBody.querySelector('tr:last-child .col-' + keyValue).innerHTML += text
      }
    }
  }).then(() => {
    closeLoader()
    hideColumns(tableDetail, ['id', 'kurs', 'kurs_rate'])
    disabledDownload = false
    if (!checkPrivileged('print', 'quotation', true)) disabledDownload = true
    setBasicDataTablePlugin($('#table-quotation-detail'), false, 100, disabledDownload)
  })
}

// FUNCTION TO SET STATUS ON SELECTED QUOTATION --ir
function setStatusQuotation(el, act) {
  qSwal = `Are you sure to ` + act + ` this qotation [NO : ${el.getAttribute('data-quo_no')}]?`
  iconSwal = `<i class="fa fa-pencil-alt"></i>`
  document.getElementById('adm-field-section').setAttribute('act', act)

  if (act == 'revision' || act == 'reorder') {
    setDataQuotation(el, act)
  } else if (act == 'view') {
    document.getElementById('modal-adm-doc').classList.add('show')
    document.getElementById('adm-preview-section').classList.remove('hide')
    setDataQuotation(el, act)
  }

  function setDataQuotation(el, act) {
    openLoader()
    quoHeader = ''
    quoDetail = ''
    loadData('loadQuoView', { quo_no: el.getAttribute('data-quo_no'), quo_id: el.getAttribute('data-quo_id') }).then(function (newData) {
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
        console.log('inputField', inputField)
        inputField.value = quoHeader[field]
        if (inputField.classList.contains('trigger-field')) inputField.onkeyup()
      }

      // SET ALL THE PRODUCT LISTS QUOTATION --ir
      console.log('quoDetail', quoDetail)
      for (const no in quoDetail) {
        document.querySelector('#add-product-quotation').onclick()
        lastProductQuo.querySelector('.quo-product-name-field').value = quoDetail[no]['description']
        lastProductQuo.querySelector('#quo-product-field').value = quoDetail[no]['size'].split('x')[0]
        lastProductQuo.querySelector('#quo-product-wide-field').value = quoDetail[no]['size'].split('x')[1]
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
  document.querySelector('#add-sales-act').onclick = function () {
    setApprove(el, act, true)
  }
}

function setApprove(el, act, afterModal) {
  if (act == "approve" && !afterModal) {
    openPoQuoModal(el, act)
    return
  }

  if (act == "approve" && afterModal) {
    let isAllInputed = checkFieldAreInputedOnGroup('#header-info-order', [])
    if (!isAllInputed) {
      console.log('Please input PO number, date order and its due date!')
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

  $.ajax({
    url: '/approveQuo',
    type: 'POST',
    data: formData,
    processData: false,
    contentType: false,
    success: function (data) {
      if (data.message == 'failed') {
        console.log(`${firstUppercase(act)} quotation failed!`)
      } else {
        console.log(`${firstUppercase(act)} quotation successfully!`)
      }
      setQuotation()
      closeModal()
    },
    error: function (error) {
      console.error('Error:', error);
      console.log(`${firstUppercase(act)} quotation failed!`)
    }
  });
}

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
      <th class="styled-header">Quotation Number</th>
      <th class="styled-header">Customer Code</th>
      <th class="styled-header">Customer Name</th>
      <th class="styled-header">Product Name</th>
      <th colspan="4" class="styled-header">Size</th>
      <th class="styled-header">QTY</th>
      <th class="styled-header">Unit Price</th>
      <th class="styled-header">Price</th>
      <th class="styled-header">Process date</th>
      <th class="styled-header">Description</th>
      <th class="styled-header">Result</th>
    </tr>
  `);

  tableProdDetailTbody = document.querySelector('#table-print-excel tbody')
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
    countSumRevOpen = document.getElementById('count-sum-revision-open').textContent
    countSumApproved = document.getElementById('count-sum-approved').textContent

    tableThead.prepend('<tr><td class="no-border"></td></tr>');
    tableThead.prepend(`
      <tr>
        <td class="label-head" style="text-align:center;" colspan="3">Total Pengeluaran Quotation Bulan Ini</td>
        <td class="label-head" style="text-align:center;" colspan="3">Sisa Pengeluaran Quotation Bulan Ini</td>
        <td class="label-head" style="text-align:center;" colspan="5">Total Pengeluaran PO Bulan Ini</td>
      </tr>
      <tr>
        <td class="val-head" style="text-align:center;" colspan="3">${countSumAll}</td>
        <td class="val-head" style="text-align:center;" colspan="3">${countSumRevOpen}</td>
        <td class="val-head" style="text-align:center;" colspan="5">${countSumApproved}</td>
      </tr>
    `);

    tableThead.prepend('<tr><td class="no-border"></td></tr>');
    tableThead.prepend(`<tr><td class="no-border title-head-tb" colspan="7">Report Quotation ${formattedStartDate} - ${formattedEndDate}</td></tr>`);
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
  wrapTablePrint.find('td,th').css({
    "vertical-align": "middle",
  });

  var textNameFile = printType === 'sales-detail'
    ? 'Quotation Report Customer ' + tableContent.find('.head-priod').text()
    : 'Report Penawaran Tahun 2024 ' + tableContent.find('.head-priod').text();

  exportToExcel(wrapTablePrint.attr('id'), textNameFile);
}

function loadCountQuo() {
  const startPeriodOrder = document.querySelector('#start-date-quotation').value;
  const endPeriodOrder = document.querySelector('#end-date-quotation').value;

  const data = new URLSearchParams();
  data.append('startPeriod', startPeriodOrder);
  data.append('endPeriod', endPeriodOrder);

  fetch('countQuotation', {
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
      document.getElementById('count-sum-approved').textContent = `Rp ${CountSumApproved}`;
      document.getElementById('count-sum-revision-open').textContent = `Rp ${CountSumRevisionOpen}`;
    })
    .catch(error => {
      console.error('Error:', error);
    });
}

function formatDate(dateString) {
  var date = new Date(dateString);
  var day = ("0" + date.getDate()).slice(-2); 
  var month = ("0" + (date.getMonth() + 1)).slice(-2); 
  var year = date.getFullYear();
  return day + '/' + month + '/' + year;
}

// FORMAT NUMBER --repi
function formatNumber(number) {
  let formattedNumber = parseFloat(number).toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  if (formattedNumber.endsWith(',00')) {
    formattedNumber = formattedNumber.slice(0, -3);
  }

  return formattedNumber;
}

document.getElementById('view-quotation').onclick = function () {
  var quotation = document.getElementById('adm-preview-section');
  if (!this.classList.contains('active')) {
    quotation.classList.remove('hide');
    this.innerHTML = '<i class="bi bi-file-earmark-pdf-fill"></i> Hide Quotation';
    this.classList.add('active');
  } else {
    quotation.classList.add('hide');
    this.innerHTML = '<i class="bi bi-file-earmark-pdf-fill"></i> Preview Quotation';
    this.classList.remove('active');
  }
};


$(document).ready(function () {
  $("#header-modal-print-preview").on("click", function () {
    $('#modal-print-preview').removeClass('show')
  });
});

// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

setTables = ['table-sales']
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
// ADD CONTENT MODAL --ir
modals = ["#modal-add-order", "#modal-update-order", "#modal-update-product", "#modal-print-preview", "#modal-print-label-process"]
fillModalContent(modals)
modalAddSales = document.querySelector(modals[0])
modalUpdateSales = document.querySelector(modals[1])
modalUpdateProduct = document.querySelector(modals[2])
modalPreviewPrint = document.querySelector(modals[3])
modalLabelPrintProcess = document.querySelector(modals[4])
selectedInfoOrderProduct = {}
orderDateField = document.querySelector('#sales-order-date-field')
uploadDrawingField = document.querySelector('#upload-drawing-field')
generateHeaderField = document.querySelector('#generate-header-field')
updateDrawingField = document.querySelector('#product-update-img-choose')
filterPeriodSalesStart = document.querySelector('#start-date-sales')
filterPeriodSalesEnd = document.querySelector('#end-date-sales')
deleteDrawingButton = document.querySelector('#delete-drawing')
uploadDrawingLists = {}
generateHeaderLists = {}

document.querySelector('#update-product-type-field').innerHTML = ``
document.querySelector('#sales-product-type-field').innerHTML = ``
for (const key in productTypes) {
  document.querySelector('#update-product-type-field').innerHTML += `<option value="${key}">${key} ${productTypes[key].product_type_name}</option>`
  document.querySelector('#sales-product-type-field').innerHTML += `<option value="${key}">${key} ${productTypes[key].product_type_name}</option>`
}

// SET MATERIAL LISTS --ir
document.querySelector('#update-material-field').innerHTML = ``
document.querySelector('#sales-material-field').innerHTML = ``
for (const material in materialLists) {
  document.querySelector('#update-material-field').innerHTML += `<option value="${material}">${material}</option>`
  document.querySelector('#sales-material-field').innerHTML += `<option value="${material}">${material}</option>`
}

// LOAD CUSTOMER LISTS --ir
loadData('loadCustomer').done(function (newData) {
  customerLists = newData.data
  document.querySelector('#sales-customer-field').innerHTML = `<option value="">-- Select Customer --</option>`
  document.querySelector('#update-customer-field').innerHTML = `<option value="">-- Select Customer --</option>`
  for (const customer in customerLists) {
    document.querySelector('#sales-customer-field').innerHTML += `<option value="${customer}">${customer} - ${customerLists[customer].customer_alias}</option>`
    document.querySelector('#update-customer-field').innerHTML += `<option value="${customer}">${customer} - ${customerLists[customer].customer_alias}</option>`
  }

  setPluginSelect2($('#sales-customer-field'))
  setPluginSelect2($('#update-customer-field'))
  setZoomContent()
})

// LOAD PROCESS LISTS --ir
processListsAdd = {}
loadData('loadProcess').done(function (newData) {
  datasProcess = newData.data
  for (const process in datasProcess) { processListsAdd[parseInt(process)] = datasProcess[process] }
})

// FUNCTION TO SET PROCESS LISTS TO NEW ROW PROCESS --ir
function setRowProcessLists(el, value) {
  el.querySelector('.process-lists').innerHTML = `<option value="">-- Select Process --</option>`
  for (const process in processListsAdd) {
    el.querySelector('.process-lists').innerHTML += `<option value="${processListsAdd[process].process_id}">${processListsAdd[process].process_id} - ${processListsAdd[process].process_alias}</option>`
  }
  setPluginSelect2($(el).find('.process-lists'))
  if (value) $(el).find('.process-lists').val(value).trigger('change')
}

// DYNAMICALLY CHANGE JOB NUMBER WHEN CHANGE ORDER DATE --ir
document.querySelector('#sales-order-date-field').onchange = function () { setJobNumber(this.value) }
intervalJobNumber = setInterval(() => {
  document.querySelector('#sales-order-date-field').onchange()
}, 5000);

// SET JOB NUMBER --ir
function setJobNumber(period) {
  // LOAD LAST JOB NUMBER --ir
  loadData('lastJobNumber', { orderDate: returnSelectedDateConvert(period, 'ym') }).done(function (countJobNumber) {
    if (countJobNumber || countJobNumber == 0) {
      countJobNumber++
      if (countJobNumber > 0) {
        countJobNumber = padZero(countJobNumber, 3)
      } else countJobNumber = padZero(1, 3)

      jobNumber = `${(period).split("-")[0].substring(2, 4)}${(period).split("-")[1]}${countJobNumber}`
      document.querySelector('#job-number-order').setAttribute('data-job_number', jobNumber)
      document.querySelector('#job-number-order').innerHTML = `<i class="fas fa-money-check"></i> Job Number : ${jobNumber}`
    }
  })
}

// FILTER BY STATUS ORDER --ir
document.querySelectorAll('.status-opt-order').forEach(box => {
  box.onclick = function () {
    if (this.classList.contains('active')) {
      this.classList.remove('active')
      document.querySelectorAll('.status-opt-order').forEach(box => { box.classList.remove('not-active') })
    } else {
      setAndremoveClassActive(this, '.status-opt-order', '#status-opt-section')
      document.querySelectorAll('.status-opt-order:not(.active)').forEach(box => { box.classList.add('not-active') })
    }
    setSales()
  }
})

// SET AREA LISTS --ir
tableSales = document.querySelector('#table-sales')
tableSalesHead = tableSales.querySelector('thead')
tableSalesBody = tableSales.querySelector('tbody')

// FILTER BY STATUS ORDER --ir
loadPrintProcessesBasket()
document.querySelector('#set-period-order').onclick = function () { setSales() }
startPeriodEl = document.querySelector('#start-date-sales')
endPeriodEl = document.querySelector('#end-date-sales')
startPeriodEl.value = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 30), 'ymd')
endPeriodEl.value = returnSelectedDateConvert(new Date(), 'ymd')
// document.querySelector('#set-period-order').click()

// FUNCTION TO SET SALES --ir
function setSales() {
  statOrder = document.querySelectorAll('.status-opt-order.active').length > 0 ? document.querySelector('.status-opt-order.active').getAttribute('data-value') : ''
  startPeriodOrder = startPeriodEl.value
  endPeriodOrder = endPeriodEl.value

  loadData('loadSales', { startPeriod: startPeriodOrder, endPeriod: endPeriodOrder, monitoring: 'yes' }).then(function (newData) {
    salesLists = newData.data
    countSales = {
      open: 0,
      production: 0,
      delivery: 0,
      completed: 0,
    }
    noOrder = 0
  }).then(() => {
    openLoader()
    tableSalesBody.innerHTML = ``
    $('#table-sales').DataTable().clear().destroy()
    noOrder = 0
  }).then(() => {
    for (key in salesLists) {
      noOrder++
      statusOrderValue = salesLists[key]['status_order']
      jobNumber = salesLists[key]['job_number']
      customerName = salesLists[key]['customer_name']
      countSales[statusOrderValue] += 1
      if (statOrder && statOrder != statusOrderValue) continue

      tableSalesBody.innerHTML += `<tr data-drawing="${salesLists[key].drawing_id}"  data-job-number="${salesLists[key].job_number}"></tr>`
      tableSalesBody.querySelector('tr:last-child').innerHTML += setTemplateCols(tablesColumn["table-sales"])
      for (keyValue in salesLists[key]) {
        value = salesLists[key][keyValue]

        if (keyValue == "no") value = noOrder
        text = value

        if (keyValue == "product_type") {
          text = `${value}`
        }

        if (keyValue == "treatment") {
          text = `( ${value} ) ${salesLists[key]['special_treatment']}`
        }

        if (keyValue.includes('date')) {
          value = value.split('T')[0]
          text = value.replaceAll("-", "/")
          if (value == "0001-01-01" && keyValue == "delivery_date") text = "Not Set Yet"
        }

        if (keyValue == "status_order") text = `<button class="status-col-order" value="${value}">${firstUppercase(value)}</button>`
        if (keyValue == "qty") text = thousandFormat(value)
        if (keyValue == "price" || keyValue == "amount") text = thousandFormat(value)
        tableSalesBody.querySelector('tr:last-child .col-' + keyValue).setAttribute('data-' + keyValue, value)
        tableSalesBody.querySelector('tr:last-child .col-' + keyValue).innerHTML += text
      }
    }
  }).then(() => {
    closeLoader()
    hideColumns(tableSales, ['id', 'process_name', 'customer_id', 'customer_name', 'drawing_image', 'special_treatment', 'product_type_name','reprocess_no','reprocess_remark','reprocess'])
    disabledDownload = false
    if (!checkPrivileged('print', 'sales_lists', true)) disabledDownload = true
    setBasicDataTablePlugin($('#table-sales'), true, -1, disabledDownload)
    for (const statusOrder in countSales) {
      document.querySelector(`.status-opt-order[data-value="${statusOrder}"]`).innerHTML = `${firstUppercase(statusOrder)} : <b>${countSales[statusOrder]}</b>`
    }
    document.querySelector('.content-wrap').classList.add('show-table')
  })
}

// FUNCTION TO LOAD PROCESSES BASKET PRINT --ir
function loadPrintProcessesBasket() {
  loadData('loadSales', { printBasket: 'printBasket' }).then(function (newData) {
    printProcessBasket = newData.data
    printProcessBasketLength = Object.keys(printProcessBasket).length
    document.querySelector('#print-all-process').innerHTML = `<i class="fa fa-print"></i> Print Kotei ( ${printProcessBasketLength} )`
  })
}

// SET DRAWING PROCESSES TO BE PRINTED LISTS --ir
document.querySelector('#clear-basket-lists').onclick = function () {
  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to clear this drawing processes on printed lists?`,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: "Yes!",
    confirmButtonText: '<i class="fas fa-power-off"></i> Yes, clear these!',
    confirmButtonAriaLabel: 'Delete!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      $.ajax({
        url: 'clearDrawingProcessPrint',
        type: 'POST',
        dataType: "JSON",
        data: {
        }, beforeSend: function () {
          openLoader()
        }, success: function (data) {
          if (data == "success") {
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Print drawing processes lists has been cleared!`
            })
            document.querySelector('#content-print-label-process').innerHTML = ``
          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to cleared print drawing processes lists!`
            })
          }
        }, complete: function () {
          closeLoader()
          loadPrintProcessesBasket()
        }
      })
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to delete this sales! <br><br>` + infoSwal
      })
    }
  })
}

// document.querySelector('#process-basket-print').onclick = function () {
//   Test = document.querySelector(".process-box").getAttribute('value-drawing');
//   console.log(Test)
// }

document.querySelector('#process-basket-print').onclick = function () {
  drawingIdPrint = selectedInfoOrderProduct['drawing_id']
  if (printProcessBasket[drawingIdPrint]) {
    Swal.fire(
      'Hold on!',
      'This drawing\'s processes already on set to be print lists.',
      'info',
    )
    return
  }
  loadData('setDrawingProcessPrint', { drawing_id: drawingIdPrint }).then(function (result) {
    if (result == "success") {
      Swal.fire(
        'Success.',
        'Successfully set label processes to be printed.',
        'success',
      )
      loadPrintProcessesBasket()
    } else {
      Swal.fire(
        'Warning',
        'Failed to set label processes to be printed.',
        'warning',
      )
    }
  })
}

// HANDLER TO CHECK OR UNCHECK ALL PROCESS LABEL PRINT --ir
document.querySelectorAll('.select-all-basket-lists').forEach(selectBox => {
  selectBox.onclick = function () {
    processListPrint = document.querySelectorAll('#content-print-label-process .box-label-drawing')
    processListPrint.forEach(list => {
      list.classList.remove('selected')
      if (selectBox.value == "select") list.classList.add('selected')
    })
  }
})

selectedInfoOrderProduct = {}
// VIEW DRAWING AND PRODUCT INFO BASED ON SELECTED ORDER --ir
function viewDrawingOrder(act) {
  if (!checkPrivileged('view', 'sales_lists')) return false

  selectedRow = tableSales.querySelectorAll('tr.selected').length > 0 ? tableSales.querySelector('tr.selected') : ''
  console.log('selectedRow', selectedRow)
  if (!selectedRow && act != "close") {
    Swal.fire(
      'Hold On!',
      'Please choose selected order and product first.',
      'info',
    )
    return
  }
  
  if (act == "close") {
    document.querySelectorAll('#table-sales tbody tr').forEach(element => {
      element.classList.remove('selected')
    })
  }

  // TOGGLE HIDE AND SHOW DETAIL SECTION --ir
  document.querySelector('.content-wrap').classList.remove('open-detail')
  document.querySelector('.content-wrap').classList.remove('full-detail')
  document.querySelector('#process-section-info').classList.remove('open-process')
  if (act == "open") document.querySelector('.content-wrap').classList.add('open-detail')
  document.querySelector(`#status_order-info`).classList.remove('open', 'production', 'delivery', 'completed')

  // FILL HEADER INFO BASED ON SELECTED ROW --ir
  const listInfoField = [
    'id', 'status_order', 'job_number', 'customer_id', 'customer_name', 'order_date', 'due_date',
    'delivery_date', 'po_no', 'drawing_count', 'drawing_id', 'product_name',
    'product_type', 'product_size', 'qty', 'price', 'amount', 'spec', 'treatment', 'special_treatment', 'material', 'reprocess_no', 'reprocess_remark', 'reprocess'
  ];
  let statOrder = '';
  for (const key of listInfoField) {
    let valueRow = selectedRow.querySelector(`.col-${key}`)?.innerHTML;
    selectedInfoOrderProduct[key] = valueRow;
    
    if (key === "treatment") {
      selectedInfoOrderProduct[key] = selectedRow.querySelector(`.col-${key}`)?.getAttribute('data-treatment');
    }
  
    if (key === "id" || key === "customer_id") continue;
  
    if (key.includes("date") || key === "status_order" || key === "qty" || key === "price") {
      selectedInfoOrderProduct[key] = selectedRow.querySelector(`.col-${key}`)?.getAttribute(`data-${key}`);
    }
  
    if (key === "status_order") {
      valueRow = selectedRow.querySelector(`.col-${key}`)?.getAttribute(`data-${key}`);
      statOrder = valueRow;
      const statusElement = document.querySelector(`#${key}-info`);
      if (statusElement) {
        statusElement.classList.add(valueRow);
      }
    }
  
    if (key === "drawing_count") {
      const drawingIdElement = selectedRow.querySelector(`.col-drawing_id`);
      if (drawingIdElement) {
        const drawingIdData = drawingIdElement.getAttribute(`data-drawing_id`);
        valueRow += ` <i>(${parseInt(drawingIdData.split("-")[1])} dari ${valueRow})</i>`;
      }
    }
  
    const infoElement = document.querySelector(`#${key}-info`);
    if (infoElement) {
      infoElement.innerHTML = firstUppercase(valueRow);
    }
  }
  
  const reprocessRemarkElement = document.querySelector('#reprocess_remark-info');
  if (reprocessRemarkElement) {
    reprocessRemarkElement.innerHTML = selectedInfoOrderProduct['reprocess_remark'] === '-' ? 'Tidak ada catatan' : selectedInfoOrderProduct['reprocess_remark'];
  }
  
  const reprocessElement = document.querySelector('#reprocess-info');
  if (reprocessElement) {
    reprocessElement.innerHTML = selectedInfoOrderProduct['reprocess'] === 'false' ? 'Ditutup' : selectedInfoOrderProduct['reprocess'];
  }  

  // ADDING CLASS BASED ON STATUS ORDER ON DETAIL SECTION --ir
  document.querySelector('#selected-detail-order').classList.remove('open', 'production', 'delivery', 'completed')
  document.querySelector('#selected-detail-order').classList.add(statOrder)

  // LOAD IMAGE ON SECTION DETAIL PRODUCT BASED ON SELECTED ORDER --ir
  loadData('loadSales', { setDrawing: "yes", id: selectedRow.querySelector(`.col-id`).getAttribute(`data-id`) }).then(function (newData) {
    dataSales = newData.data
    for (const key in dataSales) {
      document.querySelector('#drawing-section-info img').setAttribute('src', dataSales[key]['drawing_image'])
    }

    loadProductOrder(selectedRow.querySelector(`.col-drawing_id`).getAttribute(`data-drawing_id`), '#process-lists-detail', false)
  })
}

function viewDetail(el){
  document.querySelectorAll('#table-sales tbody tr').forEach(element => {
    element.classList.remove('selected')
  })
  el.closest('tr').classList.add('selected')
  viewDrawingOrder('open')
}

// TOGGLE BUTTON FOR SHOW PRODUCT DETAIL --ir
document.querySelector('#show-product-detail').onclick = function () {
  document.querySelector('#selected-detail-order').classList.remove('full-detail', 'full-image', 'full-process', 'without-desc')
  currValueLayout = this.value
  if (currValueLayout == "full-process") changeValueLayout = 'without-desc'
  if (currValueLayout == "without-desc") changeValueLayout = 'full-detail'
  if (currValueLayout == "full-detail") changeValueLayout = 'full-image'
  if (currValueLayout == "full-image") changeValueLayout = 'full-process'
  this.value = changeValueLayout
  document.querySelector('#selected-detail-order').classList.add(changeValueLayout)
}

// LOAD PROCESSES DRAWING BASED ON SELECTED ORDER AND DRAWING ID --ir
function loadProductOrder(drawing_id, section, modalSection) {
  loadData('loadOrderProcess', { drawing_id: drawing_id, byOrderOnly: "yes", monitoring: "yes" }).then(function (newData) {
    const dataProcess = newData.data;
    console.log('dataProcess', dataProcess);
    
    document.querySelector(`${section}`).innerHTML = ``;
    document.querySelector('#process-lists-title label').innerHTML = `${Object.keys(dataProcess).length} Processes`;

    document.querySelector(`${section}`).innerHTML += `<div class="process-box head"></div>`;
    document.querySelector(`${section} .process-box.head:last-child`).innerHTML += `
      <button class="act-process">Action</button>
      <button>Block</button>
      <button>Print</button>
      <button>Order</button>
      <button style="display: none;">Status</button>
      <button class="process-code-title">Code</button>
      <button>Process Name</button>
      <button style="text-align: center;">Qty Process</button>
      <button>Target Date</button>
      <button>Act Date</button>
      <button>Scan By</button>`;

    document.querySelector(`#delivery-order-section`).style.display = 'none';
    if (Object.keys(dataProcess).length > 0) {
      let areComplete = true;
      for (const key in dataProcess) {
        let planLate = 'normal';
        let targetLate = 'normal';
        const checkDateNow = new Date();
        checkDateNow.setDate(checkDateNow.getDate() - 1);
        if (new Date(dataProcess[key]['target_date'].split("T")[0]) < checkDateNow) planLate = 'late-date';
        if (new Date(dataProcess[key]['act_date'].split("T")[0]) < checkDateNow) targetLate = 'late-date';

        let actDateText = dataProcess[key]['act_date'].split("T")[0].replaceAll('-', '/');
        if (dataProcess[key]['act_date'].includes("0001-01-01")) actDateText = "-";
        const statusProcess = dataProcess[key]['status_process'];
        let deleteProcessButton = ``;
        if (statusProcess == "ongoing") {
          areComplete = false;
          deleteProcessButton = `<button class="act-process delete-process" onclick="removeProcess(this)"><i class="fa fa-times"></i></button>`;
        }
        const actProcessButton = `
          <div class="act-button">
            ${deleteProcessButton}
            <button class="act-process sort-process" onclick="setOrderSort(this)" value="up"><i class="fa fa-arrow-up"></i></button>
            <button class="act-process sort-process" onclick="setOrderSort(this)" value="down"><i class="fa fa-arrow-down"></i></button>
          </div>
        `;
        document.querySelector(`${section}`).innerHTML += `<div data-status="${statusProcess}" data-id="${key}" data-order="${dataProcess[key]['order_process']}" class="process-box exist ${statusProcess}" data-block="${dataProcess[key]['block']}"></div>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += actProcessButton;

        const isBlocked = dataProcess[key]['block'] === 'true';
        const isPrinted = dataProcess[key]['print'] === 'true';

        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="checkbox" class="button-block" value-drawing="${dataProcess[key]['drawing_id']}" order-process="${dataProcess[key]['order_process']}" value-process="${dataProcess[key]['process_id']}" status-process="${firstUppercase(dataProcess[key]['status_process'])}" ${isBlocked ? 'checked' : ''} onchange="updateBlockbox()">`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="checkbox" class="button-print" value-drawing="${dataProcess[key]['drawing_id']}" order-process="${dataProcess[key]['order_process']}" value-process="${dataProcess[key]['process_id']}" status-process="${firstUppercase(dataProcess[key]['status_process'])}" ${isPrinted ? 'checked' : ''} onchange="updatePrintbox()">`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="order-sort">${dataProcess[key]['order_process']}</button>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="${statusProcess} status-process">${firstUppercase(dataProcess[key]['status_process'])}</button>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="process-code-text">${dataProcess[key]['process_id']}</button>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="process-name-text">${dataProcess[key]['process_alias']}</button>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<select class="process-lists process-name-opt"></select>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="text" class="qty-process" style="text-align: center; width: 50%; margin-left: 27%; border: none;" value="${dataProcess[key]['qty_process']}" readonly>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="${planLate} process-target-text">${dataProcess[key]['target_date'].split("T")[0].replaceAll('-', '/')}</button>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="date" class="process-target-opt" value="${dataProcess[key]['target_date'].split("T")[0]}">`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="${targetLate}">${actDateText}</button>`;
        document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="process-scan-by">${dataProcess[key]['scan_by']}</button>`;

        setTimeout(() => {
          setRowProcessLists(document.querySelector(`${section} .process-box[data-id="${key}"]`), dataProcess[key]['process_id']);
          setEventDrag(document.querySelector(`${section} .process-box[data-id="${key}"]`), false);
        }, 100);

        const modifyProcessesButton = document.querySelector('#process-toggle-add');

        modifyProcessesButton.addEventListener('click', function() {
          const qtyProcessInputs = document.querySelectorAll('.qty-process[readonly]');
          qtyProcessInputs.forEach(input => {
            input.removeAttribute('readonly');
          });

          const blockCheckbox = document.querySelectorAll('.button-print');
          blockCheckbox.forEach(input => {
            input.setAttribute('disabled', true);
          });
        });

        const processBox = document.querySelector(`${section} .process-box:last-child`);

        const observer = new MutationObserver(mutations => {
          mutations.forEach(mutation => {
            if (mutation.attributeName === 'data-block') {
              const isBlocked = processBox.getAttribute('data-block') === 'true';
              processBox.style.backgroundColor = isBlocked ? 'var(--main-clr-blk-3)' : 'var(--cpi-clr-wht-1)';
            }
          });
        });
        observer.observe(processBox, { attributes: true });
      }

      const blockCheckboxes = document.querySelectorAll(`${section} .button-block`);
        blockCheckboxes.forEach(checkbox => {
          checkbox.addEventListener('change', function() {
            const processBox = this.closest('.process-box');
            const printCheckbox = processBox.querySelector('.button-print');
            const inputQty = processBox.querySelector('.qty-process');
            
            if (this.checked) {
              processBox.classList.add('blocked');
              printCheckbox.disabled = true;
              inputQty.disabled = true;
              processBox.setAttribute('data-block', 'true'); // Perbarui atribut data-block
            } else {
              processBox.classList.remove('blocked');
              printCheckbox.disabled = false;
              inputQty.disabled = false;
              processBox.setAttribute('data-block', 'false'); // Perbarui atribut data-block
            }
          });
        });

      checkSkippedProcesses();

      if (areComplete && selectedInfoOrderProduct['status_order'] == "production") document.querySelector(`#delivery-order-section`).style.display = 'flex';
    }
  });
}

// Event listener untuk semua checkbox dengan class '.button-print'
document.querySelectorAll('.button-print').forEach(checkbox => {
  checkbox.addEventListener('change', function() {
    const processBox = this.closest('.process-box.exist.reprocess');

    if (this.checked) {
      processBox.setAttribute('data-block', 'true');
      processBox.style.backgroundColor = 'var(--main-clr-blk-3)';
    } else {
      processBox.setAttribute('data-block', 'false');
      processBox.style.backgroundColor = 'var(--cpi-clr-wht-1)'; 
    }
  });
});

function updatePrintbox() {
  const checkboxes = document.querySelectorAll('.button-print');
  const checkedValues = Array.from(checkboxes).map(checkbox => ({
    valueDrawing: checkbox.getAttribute('value-drawing'),
    valueProcess: checkbox.getAttribute('value-process'),
    valueOrder: checkbox.getAttribute('order-process'),
    isChecked: checkbox.checked
  }));

  console.log('Nilai checkbox:', checkedValues);

  fetch('/updateCheckboxPrint', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(checkedValues)
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Terjadi kesalahan saat mengirim data.');
    }
    return response.json();
  })
  .then(data => {
    console.log('Respon dari backend:', data);
  })
  .catch(error => {
    console.error('Error:', error);
  });
}

function updateBlockbox() {
  const checkboxes = document.querySelectorAll('.button-block');
  const checkedValues = Array.from(checkboxes).map(checkbox => ({
    valueDrawing: checkbox.getAttribute('value-drawing'),
    valueProcess: checkbox.getAttribute('value-process'),
    valueOrder: checkbox.getAttribute('order-process'),
    isChecked: checkbox.checked
  }));

  console.log('Nilai checkbox:', checkedValues);

  fetch('/updateCheckboxReproses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(checkedValues)
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Terjadi kesalahan saat mengirim data.');
    }
    return response.json();
  })
  .then(data => {
    console.log('Respon dari backend:', data);
  })
  .catch(error => {
    console.error('Error:', error);
  });
}

// FUNCTION TO CHECK SKIPPED PROCESS ON PROCESSES LISTS --ir
function checkSkippedProcesses() {
  countProcesses = document.querySelectorAll('.process-box:not(.head):not(.button-set)').length
  processSkipped = false
  statusProcessBefore = ''
  document.querySelectorAll('.process-box:not(.head):not(.button-set)').forEach(row => {
    row.setAttribute('data-skipped', "no")
  })

  processDone = false
  // STARTED FROM THE BOTTOM TO CHECK IF THERE ANY SKIPPED PROCESSES --ir
  for (let index = countProcesses; index > 0; index--) {
    processBox = document.querySelector(`.process-box[data-order="${index}"]`)
    statusProcess = processBox.getAttribute('data-status')
    processSkipped = false
    if (statusProcessBefore == 'late' || statusProcessBefore == 'complete') processDone = true
    if ((statusProcessBefore == 'late' || statusProcessBefore == 'complete') && statusProcess == "ongoing") {
      processSkipped = true
    }
    if (statusProcessBefore == 'ongoing' && statusProcess == "ongoing" && processDone) {
      processSkipped = true
    }
    statusProcessBefore = statusProcess
    if (statusProcess == "ongoing" && processSkipped) processBox.setAttribute('data-skipped', "skipped")
  }
}

// FUNCTION TO SET FULLSCREEN OR NOT ON DETAIL ORDER AND PRODUCT SECTION --ir
function fullSectionDetail(act) {
  document.querySelector('#content-sales_lists').classList.remove('full-detail')
  if (act == "full") document.querySelector('#content-sales_lists').classList.add('full-detail')
}

// DELETE AREA ID --ir
function deleteSales() {
  if (!checkPrivileged('delete', 'sales_lists')) return false

  selectedRow = document.querySelector('#table-sales tr.selected')
  if (!selectedRow) {
    Swal.fire(
      'Hold on!',
      'Please select sales first!',
      'info',
    )
    return false
  }

  id = selectedRow.querySelector('.col-sales_id').getAttribute('data-sales_id')
  salesName = selectedRow.querySelector('.col-sales_name').getAttribute('data-sales_name')
  infoSwal = `<span>Sales ID : <b> ${id} </b></span><br> `
  infoSwal += `<span>Sales Name : <b> ${salesName} </b></span>`

  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to delete this sales?  <br><br>` + infoSwal,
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
        url: 'deleteSales',
        type: 'POST',
        dataType: "JSON",
        data: {
          id: id,
          salesName: salesName,
        }, beforeSend: function () {
          openLoader()
        }, success: function (data) {
          if (data == "success") {
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully delete this sales! <br><br>` + infoSwal
            })
          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to delete this sales! <br><br>` + infoSwal
            })
          }
        }, complete: function () {
          setSales('')
          closeLoader()
        }
      })
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to delete this sales! <br><br>` + infoSwal
      })
    }
  })
}

// TRIGGER OPEN MODAL UPDATE ORDER SALES --ir
function updateOrderModal(el) {
  if (!checkPrivileged('update', 'sales_lists')) return false

  document.querySelector('#job-number-order-update').setAttribute('data-job_number', `${selectedInfoOrderProduct['job_number']}`)
  document.querySelector('#job-number-order-update').innerHTML = `Job Number : <b>${selectedInfoOrderProduct['job_number']}</b>`
  document.querySelector('#update-id-field').value = selectedInfoOrderProduct['id']
  document.querySelector('#update-po-no-field').value = selectedInfoOrderProduct['po_no']
  document.querySelector('#update-order-date-field').value = selectedInfoOrderProduct['order_date']
  document.querySelector('#update-due-date-field').value = selectedInfoOrderProduct['due_date']
  document.querySelector('#update-customer-field').value = selectedInfoOrderProduct['customer_id']
  $('#update-customer-field').trigger('change')

  openModal(modals[1])
}

// TRIGGER OPEN MODAL UPDATE PRODUCT SALES --ir
function updateProductModal(el) {
  if (!checkPrivileged('update', 'sales_lists')) return false

  document.querySelector('#header-update-order-product').innerHTML = ``
  if (document.querySelector('#title-update-product-section #status_order-info')) document.querySelector('#title-update-product-section #status_order-info').remove()
  document.querySelector('#title-update-product-section').innerHTML += document.querySelector('#status_order-info').outerHTML

  document.querySelector('#header-update-order-product').innerHTML += `${document.querySelector('#customer_name-info').outerHTML}`
  document.querySelector('#header-update-order-product').innerHTML += document.querySelector('#order_date-box').outerHTML
  document.querySelector('#header-update-order-product').innerHTML += document.querySelector('#due_date-box').outerHTML
  document.querySelector('#header-update-order-product').innerHTML += document.querySelector('#delivery_date-box').outerHTML
  document.querySelector('#header-update-order-product').innerHTML += document.querySelector('#po_no-box').outerHTML
  document.querySelector('#header-update-order-product').innerHTML += document.querySelector('#drawing_count-box').outerHTML
  document.querySelector('#product-update-img img').src = document.querySelector('#drawing-section-info img').getAttribute('src')

  document.querySelector('#job-number-order-product').setAttribute('data-job_number', `${selectedInfoOrderProduct['job_number']}`)
  document.querySelector('#job-number-order-product').innerHTML = `Job Number : <b>${selectedInfoOrderProduct['job_number']}</b>`
  document.querySelector('#drawing-id-order-product').setAttribute('data-drawing_id', `${selectedInfoOrderProduct['drawing_id']}`)
  document.querySelector('#drawing-id-order-product').innerHTML = `Drawing ID : <b>${selectedInfoOrderProduct['drawing_id']}</b>`
  document.querySelector('#update-id-drawing-order-field').value = selectedInfoOrderProduct['id']
  document.querySelector('#update-product-name-field').value = selectedInfoOrderProduct['product_name']
  document.querySelector('#update-product-type-field').value = selectedInfoOrderProduct['product_type']
  document.querySelector('#update-product-size-field').value = selectedInfoOrderProduct['product_size']
  document.querySelector('#update-qty-field').value = selectedInfoOrderProduct['qty']
  document.querySelector('#update-price-field').value = selectedInfoOrderProduct['price']
  document.querySelector('#update-spec-field').value = selectedInfoOrderProduct['spec']
  document.querySelector('#update-special-treatment-field').value = selectedInfoOrderProduct['special_treatment']
  document.querySelector('#update-material-field').value = selectedInfoOrderProduct['material']
  document.querySelector('#update-reprocess-no-field').value = selectedInfoOrderProduct['reprocess_no']
  document.querySelector('#update-reprocess-field').value = selectedInfoOrderProduct['reprocess']
  document.querySelector('#update-reprocess-remark-field').value = selectedInfoOrderProduct['reprocess_remark']
  document.querySelector(`#update-reprocess-no-section`).classList.add('lock')
  document.querySelectorAll('.update-treatment-opt').forEach(x => x.classList.remove('active'))
  document.querySelector(`#update-special-treatment-section`).classList.remove('lock')

  if (selectedInfoOrderProduct['treatment'] != "-") {
    for (const treatment of selectedInfoOrderProduct['treatment'].split(",")) {
      document.querySelector(`.update-treatment-opt[value="${treatment}"]`).classList.add('active')
    }
  }

  if (selectedInfoOrderProduct['treatment'] == "H,N" || selectedInfoOrderProduct['treatment'] == "N,H")
    document.querySelector(`#update-special-treatment-section`).classList.add('lock')

  openModal(modals[2])
}

function updateReprocess(act) {
  if (!checkPrivileged('update', 'sales_lists')) return false;

  const jobNumber = document.querySelector('#job-number-order-product').getAttribute('data-job_number');
  const drawingId = document.querySelector('#drawing-id-order-product').getAttribute('data-drawing_id');
  const reprocess = document.querySelector('#update-reprocess-field').value;
  const reprocessBefore = selectedInfoOrderProduct['reprocess'];
  const reprocessNo = document.querySelector('#update-reprocess-no-field').value;
  const reprocessNoBefore = parseInt(selectedInfoOrderProduct['reprocess_no']);
  const reprocessRemark = document.querySelector('#update-reprocess-remark-field').value;
  const reprocessRemarkBefore = selectedInfoOrderProduct['reprocess_remark'];

  const reprocessNoswal = reprocessNoBefore + 1;

  console.log('jobNumber:', jobNumber, 'drawingId:', drawingId, 'reprocess:', reprocess, 'reprocessBefore:', reprocessBefore, 'reprocessNo:', reprocessNo, 'reprocessNoBefore:', reprocessNoBefore, 'reprocessRemark:', reprocessRemark, 'reprocessRemarkBefore:', reprocessRemarkBefore);

  let infoSwal = `<span>Reprocess : <b> ${reprocess} </b></span><br>`;
  infoSwal += `<span>Reprocess Number : <b> ${reprocessNoswal} </b></span><br>`;
  infoSwal += `<span>Reprocess Remark: <b> ${reprocessRemark} </b></span><br>`;

  let iconSwal = `<i class="fa fa-pencil-alt"></i>`;

  Swal.fire({
    title: "Hold on!",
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
      $.ajax({
        url: 'updateReprocess',
        type: 'POST',
        dataType: "JSON",
        data: {
          job_number: jobNumber,
          drawing_id: drawingId,
          reprocess: reprocess,
          reprocess_before: reprocessBefore,
          reprocess_no: reprocessNo,
          reprocess_no_before: reprocessNoBefore,
          reprocess_remark: reprocessRemark,
          reprocess_remark_before: reprocessRemarkBefore,
          act: act,
        },
        beforeSend: function () {
          openLoader();
        },
        success: function (data) {
          if (data === "success") {
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully ` + act + ` product on selected order! <br><br>` + infoSwal,
            });

          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to update product on selected order! <br><br>` + infoSwal,
            });
          }
        },
        complete: function () {
          loadProductOrder(selectedRow.querySelector(`.col-drawing_id`).getAttribute(`data-drawing_id`), '#process-lists-detail', false);
          closeLoader();
          closeModal();
        }
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this product on selected order! <br><br>` + infoSwal,
      });
    }
  });
}

// HANDLING OPTION TREATMENT --ir
document.querySelectorAll('.treatment-opt').forEach(treatment => {
  treatment.onclick = function () {
    // IF A ARE SELECTED, RESET ALL SELECTED TREATMENT --ir
    if (treatment.value == "A" || document.querySelector('.treatment-opt[value="A"].active'))
      setAndremoveClassActive(treatment, '.treatment-opt', '.treatment-opt-section')
    else treatment.classList.toggle('active')

    // IF H & N ARE SELECTED, LOCK SPRCIAL TREATMENT --ir
    document.querySelector('.sales-special-treatment-section').classList.remove('lock')
    if (document.querySelector('.treatment-opt[value="H"]').classList.contains('active')
      && document.querySelector('.treatment-opt[value="N"]').classList.contains('active')) {
      document.querySelector('.sales-special-treatment-section').classList.add('lock')
      document.querySelector('.sales-special-treatment-section input').value = ''
    }

    // FILL VALUE TREATMENT --ir
    drawingSection = document.querySelector('#drawing-lists .drawing-list-box.active').getAttribute('data-drawing')
    valueTreatment = []
    document.querySelectorAll('.treatment-opt.active').forEach(treatment => {
      valueTreatment.push(treatment.value)
    })
    uploadDrawingLists[drawingSection]['treatment'] = valueTreatment.join(',')
  }
})

// HANDLING OPTION TREATMENT ON UPDATE PRODUCT --ir
document.querySelectorAll('.update-treatment-opt').forEach(treatment => {
  treatment.onclick = function () {
    // IF A ARE SELECTED, RESET ALL SELECTED TREATMENT --ir
    if (treatment.value == "A" || document.querySelector('.update-treatment-opt[value="A"].active'))
      setAndremoveClassActive(treatment, '.update-treatment-opt', '.treatment-opt-section-update')
    else treatment.classList.toggle('active')

    // IF H & N ARE SELECTED, LOCK SPRCIAL TREATMENT --ir
    document.querySelector('#update-special-treatment-section').classList.remove('lock')
    if (document.querySelector('.update-treatment-opt[value="H"]').classList.contains('active')
      && document.querySelector('.update-treatment-opt[value="N"]').classList.contains('active')) {
      document.querySelector('#update-special-treatment-section').classList.add('lock')
      document.querySelector('#update-special-treatment-section input').value = ''
    }
  }
})

document.querySelector('#proceed-order').onclick = function () {
  updateProduct('update', true, 'production')
}
document.querySelector('#delivery-order').onclick = function () {
  updateProduct('update', true, 'delivery')
}

document.querySelector('#delete-sales').onclick = function () {
  if (!checkPrivileged('delete', 'sales_lists')) return false

  selectedRow = tableSalesBody.querySelector('tr.selected')
  if (!selectedRow) {
    Swal.fire(
      'Hold on!',
      'Please select drawing order first.',
      'info',
    )
    return
  }

  jobNumber = selectedRow.querySelector('.col-job_number').getAttribute('data-job_number')
  drawingId = selectedRow.querySelector('.col-drawing_id').getAttribute('data-drawing_id')
  productName = selectedRow.querySelector('.col-product_name').getAttribute('data-product_name')
  customerName = selectedRow.querySelector('.col-customer_name').getAttribute('data-customer_name')
  statusOrder = selectedRow.querySelector('.col-status_order').getAttribute('data-status_order')
  if (statusOrder == "completed") {
    Swal.fire(
      'Hold on!',
      'This order has already been completed.',
      'info',
    )
    return
  }

  infoSwal = `<span>Job Number : <b> ${jobNumber} </b></span><br> `
  infoSwal += `<span>Drawing ID : <b> ${drawingId} </b></span><br>`
  infoSwal += `<span>Customer Name: <b> ${customerName} </b></span><br>`
  infoSwal += `<span>Product Name: <b> ${productName} </b></span><br>`
  qSwal = `Are you sure to cancel this order? <br><br>` + infoSwal

  Swal.fire({
    title: "Hold on!",
    html: qSwal,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: "Yes!",
    confirmButtonText: `<i class="fa fa-trash-alt"></i> Yes, cancel this!`,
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
          id: selectedRow.querySelector('.col-id').getAttribute('data-id'),
          job_number: jobNumber,
          drawing_id: drawingId,
          act: "delete",
          status_order: "cancel",
          proceed: true,
        },
        beforeSend: function () {
        }, success: function (data) {
          if (data == "success") {
            document.querySelector('#set-period-order').click()
          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to cancel on selected order! <br><br>` + infoSwal
            })
          }
        }, complete: function () {
        }
      })
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `This order was not cancelled! <br><br>` + infoSwal
      })
    }
  })

}

// TRIGGER CLICK TO UPLOAD DRAWING --ir
document.querySelector('#upload-drawing').onclick = function () {
  uploadDrawingField.click()
}

// UPDATE DRAWING IMAGE --ir
updateDrawingField.onchange = function () {
  if (this.files.length > 0) {
    uploadFiles = this.files
    let reader = new FileReader()
    reader.readAsDataURL(uploadFiles[0])
    reader.onload = function (e) {
      document.querySelector('#product-update-img img').setAttribute('src', e.target.result)
    }
  }
}

// CHECK IF DRAWING UPLOAD FIELD ARE FILL OR NOT --ir
uploadDrawingField.onchange = function () {
  if (Object.keys(uploadDrawingLists).length < 1) {
    modalAddSales.classList.remove('uploaded')
    deleteDrawingButton.classList.remove('open')
  }

  if (this.files.length > 0) {
    modalAddSales.classList.add('uploaded')
    uploadFiles = this.files
    for (var i = 0; i < uploadFiles.length; i++) {
      if (!(uploadFiles[i].type).includes('image')) continue

      let reader = new FileReader()
      reader.readAsDataURL(uploadFiles[i])
      reader.onload = function (e) {
        drawingCount = (document.querySelectorAll('.drawing-list-box').length) + 1
        document.querySelector('#drawing-lists').innerHTML += `<button onclick="viewUploadedDrawing(this)" data-drawing="${drawingCount}" class="button-set drawing-list-box"><i class="fa fa-image"></i> Drawing ${padZero((drawingCount), 1)}</button>`
        document.querySelector('#drawing-preview').innerHTML += `<img style="display:none" data-drawing="${drawingCount}" src="${e.target.result}" alt="">`
        if (drawingCount > 1) deleteDrawingButton.classList.add('open')

        uploadDrawingLists[drawingCount] = {
          drawing_base_64: e.target.result,
          product_name: "",
          product_type: "",
          product_size: "",
          qty: "",
          price: "",
          spec: "",
          treatment: "",
          special_treatment: "",
          material: "",
        }

        // IF DRAWING LISTS BOX ARE NOT ACTIVE YET, SET THE FIRST CHILD --ir
        if (document.querySelectorAll('#drawing-lists .drawing-list-box.active').length == 0) {
          document.querySelector('#drawing-lists .drawing-list-box:first-child').click()
        }
      }
    }
  }
}

// FUNCTION TO DELETE DRAWING ON ADDING NEW ORDER --ir
document.querySelector('#delete-drawing').onclick = function () {
  selectedDrawing = document.querySelector('.drawing-list-box.active')
  iconSwal = `<i class="fa fa-trash-alt"></i>`
  console.log("selectedDrawing", selectedDrawing)

  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to delete ${selectedDrawing.innerHTML}?`,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: "Yes!",
    confirmButtonText: `${iconSwal} Yes, delete this!`,
    confirmButtonAriaLabel: 'Update!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      deletedDrawingNo = selectedDrawing.getAttribute('data-drawing')
      document.querySelector(`#drawing-preview`).innerHTML = ``
      selectedDrawing.remove()
      noDrawing = 1
      uploadDrawingListsOld = uploadDrawingLists
      uploadDrawingLists = {}
      for (const key in uploadDrawingListsOld) {
        if (deletedDrawingNo == key) continue
        uploadDrawingLists[noDrawing] = uploadDrawingListsOld[key]
        document.querySelector(`.drawing-list-box[data-drawing="${key}"]`).innerHTML = `<i class="fa fa-image"></i> Drawing ${noDrawing}`
        document.querySelector(`.drawing-list-box[data-drawing="${key}"]`).setAttribute('data-drawing', noDrawing)
        document.querySelector(`#drawing-preview`).innerHTML += `<img data-drawing="${noDrawing}" src="${uploadDrawingLists[noDrawing]['drawing_base_64']}" style="display: none;">`
        noDrawing++
      }
      deleteDrawingButton.classList.remove('open')
      if (noDrawing > 2) deleteDrawingButton.classList.add('open')
      document.querySelector(`.drawing-list-box:last-child`).click()

      Swal.fire({
        title: '<strong>Success!</strong>',
        icon: 'info',
        html: `Success to remove ${selectedDrawing.innerHTML}.`
      })
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to delete ${selectedDrawing.innerHTML}.`
      })
    }
  })
}

// FUNCTION TO SAVE PRODUCT INFO BASED ON SELECTED DRAWING --ir
document.querySelectorAll('#drawing-detail-infos .form-input input, #drawing-detail-infos .form-input select').forEach(field => {
  field.onchange = function () {
    drawingSection = document.querySelector('#drawing-lists .drawing-list-box.active').getAttribute('data-drawing')
    colField = field.getAttribute('id')
    colField = colField.replace("sales-", "")
    colField = colField.replace("-field", "")
    colField = colField.replace("-", "_")
    uploadDrawingLists[drawingSection][colField] = field.value
  }
})

// SET FUNCTION TO VIEW UPLOADED DRAWING --ir
function viewUploadedDrawing(el) {
  setAndremoveClassActive(el, '.drawing-list-box', '#drawing-lists')
  document.querySelectorAll('#drawing-preview img').forEach(img => { img.style.display = 'none' })
  dataDrawing = document.querySelector('#drawing-lists .drawing-list-box.active').getAttribute('data-drawing')
  document.querySelector(`#drawing-preview img[data-drawing="${dataDrawing}"]`).style.display = 'block'

  // LOAD PRODUCT INFO BASED ON SELECTED DRAWING --ir
  emptyFields('#drawing-detail-infos', [])
  for (const key in uploadDrawingLists[dataDrawing]) {
    if (key == "drawing_base_64") continue
    fieldInput = key.replace("_", "-")
    if (key == "treatment") {
      valueTreatment = uploadDrawingLists[dataDrawing][key]
      document.querySelector(`.sales-special-treatment-section`).classList.remove('lock')
      document.querySelectorAll('.treatment-opt').forEach(x => { x.classList.remove('active') })
      if (valueTreatment) {
        for (const treatment of valueTreatment.split(",")) {
          document.querySelector(`.treatment-opt[value="${treatment}"]`).classList.add('active')
        }
      }
      if (valueTreatment == "H,N" || valueTreatment == "N,H")
        document.querySelector(`.sales-special-treatment-section`).classList.add('lock')
      continue
    }
    document.querySelector(`#sales-${fieldInput}-field`).value = uploadDrawingLists[dataDrawing][key]
  }
}

// FUNCTION TO UPDATE HEADER SELECTED ORDER --ir
function updateOrder(act) {
  if (!checkPrivileged('update', 'sales_lists')) return false

  // CHECK HEADER FIELD --ir
  let isAllInputed = checkFieldAreInputedOnGroup('#header-update-order', [])
  if (!isAllInputed) {
    Swal.fire({
      title: 'Hold on!',
      text: 'Please type header info first !',
      icon: 'info',
    })
    return
  }

  jobNumber = document.querySelector('#job-number-order-update').getAttribute('data-job_number')
  poNo = document.querySelector('#update-po-no-field').value
  poNoBefore = selectedInfoOrderProduct['po_no']
  orderDate = document.querySelector('#update-order-date-field').value
  dueDate = document.querySelector('#update-due-date-field').value
  dueDateBefore = selectedInfoOrderProduct['due_date']
  customerId = document.querySelector('#update-customer-field').value
  customerName = getSelectedOptionText(document.querySelector('#update-customer-field'))
  customerNameBefore = selectedInfoOrderProduct['customer_name']

  infoSwal = `<span>Job Number : <b> ${jobNumber} </b></span><br> `
  infoSwal += `<span>Order Date : <b> ${returnSelectedDateConvert(orderDate, 'ymdTextShort')} </b></span><br> `

  infoSwal += `<span>Po No / Job Name: <b> ${poNo} </b></span><br>`
  if (poNo != poNoBefore) infoSwal += `<span><i>*Po No / Job Name Before</i> : <b> ${poNoBefore} </b></span><br>`

  infoSwal += `<span>Customer : <b> ${customerName} </b></span><br>`
  if (customerName != customerNameBefore) infoSwal += `<span><i>*Customer Before</i>: <b> ${customerNameBefore} </b></span><br> `

  infoSwal += `<span>Due Date : <b> ${returnSelectedDateConvert(dueDate, 'ymdTextShort')} </b></span><br> `
  if (dueDate != dueDateBefore) infoSwal += `<span><i>*Due Date Before</i> : <b> ${returnSelectedDateConvert(dueDateBefore, 'ymdTextShort')} </b></span><br> `

  iconSwal = `<i class="fa fa-pencil-alt"></i>`

  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to ` + act + ` this new order? <br><br>` + infoSwal,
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
        url: 'updateSales',
        type: 'POST',
        dataType: "JSON",
        data: {
          job_number: jobNumber,
          po_no: poNo,
          po_no_before: poNoBefore,
          order_date: orderDate,
          due_date: dueDate,
          due_date_before: dueDateBefore,
          customer_id: customerId,
          customer_name: customerName,
          customer_name_before: customerNameBefore,
          act: act,
        },
        beforeSend: function () {
          openLoader()
        }, success: function (data) {
          if (data == "success") {
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully update order! <br><br>` + infoSwal
            })

            // CHANGE ALL UPDATED VALUE ON TABLE, DETAIL SECTION AND OTHERS SECTION --ir
            selectedInfoOrderProduct['po_no'] = poNo
            selectedInfoOrderProduct['due_date'] = dueDate
            selectedInfoOrderProduct['customer_id'] = customerId
            selectedInfoOrderProduct['customer_name'] = customerName

            fieldChange = ['po_no', 'due_date', 'customer_id', 'customer_name']
            document.querySelectorAll(`tr[data-job-number="${jobNumber}"]`).forEach(row => {
              for (const field of fieldChange) {
                valueChange = selectedInfoOrderProduct[field]
                textChange = selectedInfoOrderProduct[field]
                if (field.includes('date')) textChange = `${returnSelectedDateConvert(valueChange, 'ymdText')}`
                row.querySelector(`.col-${field}`).setAttribute(`data-${field}`, valueChange)
                row.querySelector(`.col-${field}`).innerHTML = textChange
                if (document.querySelector(`#${field}-info`)) document.querySelector(`#${field}-info`).innerHTML = textChange
              }
            })
          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to update order! <br><br>` + infoSwal
            })
          }
        }, complete: function () {
          closeLoader()
          closeModal()
        }
      })
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this new order! <br><br>` + infoSwal
      })
    }
  })
}

// FUNCTION TO UPDATE PRODUCT ON SELECTED ORDER --ir
function updateProduct(act, proceed, statusProceed) {
  if (!checkPrivileged('update', 'sales_lists')) return false

  jobNumber = document.querySelector('#job-number-order-product').getAttribute('data-job_number')
  drawingId = document.querySelector('#drawing-id-order-product').getAttribute('data-drawing_id')
  idDrawingOrder = document.querySelector('#update-id-drawing-order-field').value
  productName = document.querySelector('#update-product-name-field').value
  productNameBefore = selectedInfoOrderProduct['product_name']
  productType = document.querySelector('#update-product-type-field').value
  productTypeBefore = selectedInfoOrderProduct['product_type']
  productSize = document.querySelector('#update-product-size-field').value
  productSizeBefore = selectedInfoOrderProduct['product_size']
  qty = document.querySelector('#update-qty-field').value
  qtyBefore = selectedInfoOrderProduct['qty']
  price = document.querySelector('#update-price-field').value
  priceBefore = selectedInfoOrderProduct['price']
  spec = document.querySelector('#update-spec-field').value
  specBefore = selectedInfoOrderProduct['spec']
  material = document.querySelector('#update-material-field').value
  materialBefore = selectedInfoOrderProduct['material']

  treatment = []
  document.querySelectorAll('.update-treatment-opt.active').forEach(x => treatment.push(x.value))
  treatment = treatment.join(',')
  if (!treatment && !proceed) {
    Swal.fire({
      title: 'Hold on!',
      text: 'Please choose treatment first !',
      icon: 'info',
    })
    return
  }

  treatmentBefore = selectedInfoOrderProduct['treatment']
  specialTreatment = document.querySelector('#update-special-treatment-field').value
  specialTreatment = specialTreatment ? specialTreatment : '-'
  specialTreatmentBefore = selectedInfoOrderProduct['special_treatment']
  orderDate = selectedInfoOrderProduct['order_date']
  poNo = selectedInfoOrderProduct['po_no']
  dueDate = selectedInfoOrderProduct['due_date']
  deliveryDate = selectedInfoOrderProduct['delivery_date']
  customerName = selectedInfoOrderProduct['customer_name']
  drawingImage = document.querySelector('#product-update-img img').getAttribute('src')

  // IF ACT ARE PROCEED STATUS ORDER --ir
  if (proceed) {
    jobNumber = selectedInfoOrderProduct['job_number']
    drawingId = selectedInfoOrderProduct['drawing_id']
    productName = selectedInfoOrderProduct['product_name']
    productType = selectedInfoOrderProduct['product_type']
    productSize = selectedInfoOrderProduct['product_size']
    qty = selectedInfoOrderProduct['qty']
    price = selectedInfoOrderProduct['price']
    spec = selectedInfoOrderProduct['spec']
    idDrawingOrder = selectedInfoOrderProduct['id']
    material = selectedInfoOrderProduct['material']
    treatment = selectedInfoOrderProduct['treatment']
    specialTreatment = selectedInfoOrderProduct['special_treatment']
  }

  infoSwal = `<span>Job Number : <b> ${jobNumber} </b></span><br> `
  infoSwal += `<span>Customer : <b> ${customerName} </b></span><br>`
  infoSwal += `<span>Po No / Job Name: <b> ${poNo} </b></span><br>`
  infoSwal += `<span>Order Date : <b> ${returnSelectedDateConvert(orderDate, 'ymdTextShort')} </b></span><br> `
  infoSwal += `<span>Due Date : <b> ${returnSelectedDateConvert(dueDate, 'ymdTextShort')} </b></span><br><br> `
  infoSwal += `<span>Drawing ID : <b> ${drawingId} </b></span><br>`

  infoSwal += `<span>Product Name: <b> ${productName} </b></span><br>`
  if (!proceed && productName != productNameBefore) infoSwal += `<span><i>*Product Name Before</i> : <b> ${productNameBefore} </b></span><br>`

  infoSwal += `<span>Product Type: <b> ${productType} </b></span><br>`
  if (!proceed && productType != productTypeBefore) infoSwal += `<span><i>*Product Type Before</i>: <b> ${productTypeBefore} </b></span><br> `

  infoSwal += `<span>Product Size: <b> ${productSize} </b></span><br>`
  if (!proceed && productSize != productSizeBefore) infoSwal += `<span><i>*Product Size Before</i>: <b> ${productSizeBefore} </b></span><br> `

  infoSwal += `<span>Qty : <b> ${thousandFormat(qty)} </b></span><br> `
  if (!proceed && qty != qtyBefore) infoSwal += `<span><i>*Qty Before</i> : <b> ${thousandFormat(qtyBefore)} </b></span><br> `

  infoSwal += `<span>Price : <b> ${thousandFormat(price, true)} </b></span><br> `
  if (!proceed && price != priceBefore) infoSwal += `<span><i>*Price Before</i> : <b> ${thousandFormat(price, true)} </b></span><br> `

  infoSwal += `<span>Marking : <b> ${spec} </b></span><br> `
  if (!proceed && spec != specBefore) infoSwal += `<span><i>*Marking Before</i> : <b> ${specBefore} </b></span><br> `

  infoSwal += `<span>Treatment : <b> ${treatment} </b></span><br> `
  if (!proceed && treatment != treatmentBefore) infoSwal += `<span><i>*Treatment Before</i> : <b> ${treatmentBefore} </b></span><br> `

  infoSwal += `<span>Special Treatment : <b> ${specialTreatment} </b></span><br> `
  if (!proceed && specialTreatment != specialTreatmentBefore) infoSwal += `<span><i>*Special Treatment Before</i> : <b> ${specialTreatmentBefore} </b></span><br> `

  infoSwal += `<span>Material : <b> ${material} </b></span><br> `
  if (!proceed && material != materialBefore) infoSwal += `<span><i>*Material Before</i> : <b> ${materialBefore} </b></span><br> `

  iconSwal = `<i class="fa fa-pencil-alt"></i>`

  qSwal = `Are you sure to ` + act + ` this product on selected order? <br><br>` + infoSwal
  if (proceed) qSwal = `Are you sure to proceed this product order to production? <br><br>` + infoSwal
  if (proceed && statusProceed == "delivery") {
    qSwal = `Are you sure to proceed this product order to delivery? <br><br>` + infoSwal
  }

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
          drawing_image: drawingImage,
          id: idDrawingOrder,
          po_no: poNo,
          customer_name: customerName,
          product_name: productName,
          product_name_before: productNameBefore,
          product_type: productType,
          product_type_before: productTypeBefore,
          product_size: productSize,
          product_size_before: productSizeBefore,
          qty: qty,
          qty_before: qtyBefore,
          price: price,
          price_before: priceBefore,
          spec: spec,
          spec_before: specBefore,
          treatment: treatment,
          treatment_before: treatmentBefore,
          special_treatment: specialTreatment,
          special_treatment_before: specialTreatmentBefore,
          material: material,
          material_before: materialBefore,
          act: act,
          status_order: statusProceed,
          proceed: proceed,
          delivery_date: deliveryDate,
        },
        beforeSend: function () {
          openLoader()
        }, success: function (data) {
          if (data == "success") {
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Successfully ` + act + ` product on selected order! <br><br>` + infoSwal
            })

            // CHANGE ALL UPDATED VALUE ON TABLE, DETAIL SECTION AND OTHERS SECTION --ir
            selectedInfoOrderProduct['product_name'] = productName
            selectedInfoOrderProduct['product_type'] = productType
            selectedInfoOrderProduct['product_size'] = productSize
            selectedInfoOrderProduct['qty'] = qty
            selectedInfoOrderProduct['price'] = price
            selectedInfoOrderProduct['spec'] = spec
            selectedInfoOrderProduct['treatment'] = treatment
            selectedInfoOrderProduct['special_treatment'] = specialTreatment
            selectedInfoOrderProduct['material'] = material

            if (!proceed) document.querySelector(`#drawing-section-info img`).setAttribute("src", drawingImage)
            fieldChange = ['product_name', 'product_type', 'product_size', 'qty', 'price', 'spec', 'treatment', 'special_treatment', 'material']
            document.querySelectorAll(`tr[data-job-number="${jobNumber}"][data-drawing="${drawingId}"]`).forEach(row => {
              for (const field of fieldChange) {
                valueChange = selectedInfoOrderProduct[field]
                textChange = selectedInfoOrderProduct[field]
                if (field.includes('date')) textChange = `${returnSelectedDateConvert(valueChange, 'ymdText')}`
                row.querySelector(`.col-${field}`).setAttribute(`data-${field}`, valueChange)
                row.querySelector(`.col-${field}`).innerHTML = textChange
                if (document.querySelector(`#${field}-info`)) document.querySelector(`#${field}-info`).innerHTML = textChange
              }
            })

            // UPDATE ALL SECTION FOR STATUS ORDER VALUE --ir
            if (proceed) {
              document.querySelector(`tr[data-job-number="${jobNumber}"][data-drawing="${drawingId}"]`).querySelector(`.col-status_order`).setAttribute(`data-status_order`, statusProceed)
              document.querySelector(`tr[data-job-number="${jobNumber}"][data-drawing="${drawingId}"]`).querySelector(`.status-col-order`).value = statusProceed
              document.querySelector(`tr[data-job-number="${jobNumber}"][data-drawing="${drawingId}"]`).querySelector(`.status-col-order`).innerHTML = firstUppercase(statusProceed)
              document.querySelector(`#selected-detail-order`).className = ""
              document.querySelector(`#status_order-info`).className = ""
              document.querySelector(`#selected-detail-order`).classList.add(statusProceed)
              document.querySelector(`#status_order-info`).classList.add(statusProceed)
              document.querySelector(`#status_order-info`).innerHTML = firstUppercase(statusProceed)
              selectedInfoOrderProduct['status_order'] = statusProceed
              countSales['open'] = (parseInt(countSales['open']) - 1)
              countSales[statusProceed] = (parseInt(countSales[statusProceed]) + 1)

              for (const statusOrder in countSales) {
                document.querySelector(`.status-opt-order[data-value="${statusOrder}"]`).innerHTML = `${firstUppercase(statusOrder)} : <b>${countSales[statusOrder]}</b>`
              }

              if (statusProceed == "delivery") document.querySelector(`#delivery-order-section`).style.display = 'none'

            }
          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Failed to product on selected order! <br><br>` + infoSwal
            })
          }
        }, complete: function () {
          closeLoader()
          closeModal()
        }
      })
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this product on selected order! <br><br>` + infoSwal
      })
    }
  })
}

// HANDLER TOGGLE FOR SHOW ADDING PROCESS SECTION --ir
document.querySelectorAll('.add-processes-toggle').forEach(toggle => {
  toggle.addEventListener("click", function () {
    htmlConfirmation = `Cancel to alter processes for this product ? `
    if (toggle.value == "open") {
      htmlConfirmation = `Alter processes for this product ? `
    }

    Swal.fire({
      title: "Hold on!",
      html: htmlConfirmation,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: colorThemes["b7-clr-org-1"],
      cancelButtonColor: colorThemes["b7-clr-blu-2"],
      confirmButtonText: "Yes!",
      confirmButtonText: '<i class="fas fa-power-off"></i> Yes!',
      confirmButtonAriaLabel: 'Delete!',
      cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
      cancelButtonAriaLabel: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        if (toggle.value == "open") {
          document.querySelector('#process-section-info').classList.add('open-process')
          autoSortOrder()
          document.querySelectorAll('.process-box:not(.head):not(.button-set)').forEach(row => {
            setEventDrag(row, true)
          })
        } else {
          document.querySelector('#process-section-info').classList.remove('open-process')
          loadProductOrder(selectedRow.querySelector(`.col-drawing_id`).getAttribute(`data-drawing_id`), '#process-lists-detail', false)
          document.querySelectorAll('.process-box:not(.head):not(.button-set)').forEach(row => {
            setEventDrag(row, false)
          })
        }
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire({
          title: '<strong>Cancelled!</strong>',
          icon: 'info',
          html: `Cancelled!`
        })
      }
    })
  })
})

// FUNCTION TO ADD NEW BOX FOR NEW PROCESS
function rowNewProcess() {
  section = `#process-lists-detail`;
  countProcessBox = document.querySelectorAll('.process-box:not(.head):not(.button-set)').length + 1;
  actProcessButton = `
    <div class="act-button">
      <button class="act-process delete-process" onclick="removeProcess(this)"><i class="fa fa-times"></i></button>
      <button class="act-process sort-process" onclick="setOrderSort(this)" value="up"><i class="fa fa-arrow-up"></i></button>
      <button class="act-process sort-process" onclick="setOrderSort(this)" value="down"><i class="fa fa-arrow-down"></i></button>
    </div>
  `;

  document.querySelector(`${section}`).insertAdjacentHTML('beforeend', `<div data-status="ongoing" data-id="" data-order="${countProcessBox}" class="process-box new"></div>`);
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `${actProcessButton}`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="checkbox" class="button-block" disabled>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="checkbox" class="button-print" disabled>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="order-sort">${countProcessBox}</button>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="ongoing status-process">Ongoing</button>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="process-code-text">-</button>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="process-name-text">-</button>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button class="process-target-text">-</button>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<select class="process-lists process-name-opt"></select>`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="number" class="qty-process" style="text-align: center; width: 50%; margin-left: 27%;">`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<input type="date" class="process-target-opt">`;
  document.querySelector(`${section} .process-box:last-child`).innerHTML += `<button>-</button>`;
  setRowProcessLists(document.querySelector(`${section} .process-box:last-child`));
  autoSortOrder();
  setEventDrag(document.querySelector(`${section} .process-box:last-child`), true);
}


// HANDLER TO SET DRAG AND DROP SORTING HANDLER --ir 
function setEventDrag(el, setEvent) {
  el.setAttribute('draggable', false)
  el.removeEventListener('dragend', () => { dragEnd(); autoSortOrder() })
  el.removeEventListener('dragover', () => { dragOver(event) })
  el.removeEventListener('dragstart', () => { dragStart(event) })
  if (setEvent) {
    el.setAttribute('draggable', true)
    el.addEventListener('dragend', () => { dragEnd(); autoSortOrder() })
    el.addEventListener('dragover', () => { dragOver(event) })
    el.addEventListener('dragstart', () => { dragStart(event) })
  }
}

// FUNCTION TO REMOVE PROCESS BOX --ir
function removeProcess(el) {
  el = el.closest('.process-box')
  el.remove()
  autoSortOrder()
}

// FUNCTION TO AUTO SORT ORDER PROCESSES LISTS --ir
function autoSortOrder() {
  countRowBox = document.querySelectorAll('.process-box:not(.head):not(.button-set)').length
  countRowBoxOngoing = document.querySelectorAll('.process-box:not(.head):not(.button-set)[data-status="ongoing"]').length
  noOrderProcess = 0
  noOngoingNew = 0

  document.querySelectorAll('.sort-process').forEach(sortButton => { sortButton.classList.remove('lock') })
  document.querySelectorAll('.process-box:not(.head):not(.button-set)').forEach(row => {
    noOrderProcess++
    if (row.getAttribute('data-status') == "ongoing") noOngoingNew++
    if (noOngoingNew == 1) row.querySelector('.sort-process[value="up"]').classList.add('lock')
    if (noOngoingNew == countRowBoxOngoing) row.querySelector('.sort-process[value="down"]').classList.add('lock')
    row.querySelector('.order-sort').innerHTML = `${noOrderProcess}`
    row.setAttribute('data-order', noOrderProcess)
  })
}

// FUNCTION TO SET PROCESSES
document.querySelector('#add-processes').addEventListener('click', () => {
  let productProcesses = [];
  let checkEmptyField = true;
  document.querySelectorAll('.process-box:not(.head):not(.button-set)').forEach(row => {
    const processListElem = row.querySelector('.process-lists');
    const processTargetOptElem = row.querySelector('.process-target-opt');
    const qtyProcessInputElem = row.querySelector('.qty-process');

    // CHECK EMPTY FIELD
    if (!processListElem || !processListElem.value || !processTargetOptElem || !processTargetOptElem.value) {
      checkEmptyField = false;
      return;
    }

    const productProcessList = {
      id: row.getAttribute('data-id'),
      job_number: selectedInfoOrderProduct['job_number'],
      drawing_id: selectedInfoOrderProduct['drawing_id'],
      order: row.getAttribute('data-order'),
      status: row.getAttribute('data-status'),
      process: processListElem.value,
      target_date: processTargetOptElem.value,
      qty_process: qtyProcessInputElem ? qtyProcessInputElem.value.toString() : "0",
    };

    productProcesses.push(productProcessList);
    console.log(productProcessList)
  });

  // IF THERE ARE EMPTY FIELD THEN THROW ALERT
  if (!checkEmptyField) {
    Swal.fire({
      title: 'Hold on!',
      text: 'Please choose process and target date first!',
      icon: 'info',
    });
    return;
  }

  let infoSwal = `<span>Job Number : <b> ${selectedInfoOrderProduct['job_number']} </b></span><br> `;
  infoSwal += `<span>Drawing ID : <b> ${selectedInfoOrderProduct['drawing_id']} </b></span><br>`;
  infoSwal += `<span>Product Name : <b> ${selectedInfoOrderProduct['product_name']} </b></span><br>`;

  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to update processes on this product? <br><br>` + infoSwal,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    confirmButtonText: '<i class="fas fa-power-off"></i> Yes!',
    confirmButtonAriaLabel: 'Delete!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      fetch(window.location.origin + "/setProcesses", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', },
        body: JSON.stringify(productProcesses),
      })
        .then(response => response.json())
        .then(data => {
          if (data == "success") {
            Swal.fire({
              title: '<strong>Success!</strong>',
              icon: 'success',
              html: `Success to update processes on this product! <br><br>` + infoSwal
            });
            loadProductOrder(selectedRow.querySelector(`.col-drawing_id`).getAttribute(`data-drawing_id`), '#process-lists-detail', false);
            document.querySelector('#process-section-info').classList.remove('open-process');
          } else {
            Swal.fire({
              title: '<strong>Failed!</strong>',
              icon: 'warning',
              html: `Failed to update processes on this product! <br><br>` + infoSwal
            });
          }
        })
        .catch((error) => {
          Swal.fire({
            title: '<strong>Hold on!</strong>',
            icon: 'warning',
            html: `Failed to update processes on this product! <br><br>` + infoSwal
          });
          console.error('Error:', error);
        });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to update processes on this product! <br><br>` + infoSwal
      });
    }
  });
});

function setOrderSort(el) {
  actSort = el.value
  nextEl = el.closest('.process-box').nextSibling
  prevEl = el.closest('.process-box').previousSibling
  if (actSort == "up" && prevEl) document.querySelector('#process-lists-detail').insertBefore(el.closest('.process-box'), prevEl)
  if (actSort == "down" && nextEl) document.querySelector('#process-lists-detail').insertBefore(nextEl, el.closest('.process-box'))
  autoSortOrder()
}

function checkedDrawing(el) {
  if (el.querySelector('.checked-button').classList.contains('active')) {
    el.querySelector('.checked-button').classList.remove('active')
    el.querySelector('.desc-selected').textContent = 'Drawing No Selected'
  } else {
    el.querySelector('.checked-button').classList.add('active')
    el.querySelector('.desc-selected').textContent = 'Drawing Selected'
  }
}

async function printPdfDrawing() {
  return new Promise(async (resolve, reject) => {
    openLoader()
    $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-0-4-1.min.js"></script></div>')

    wrapPrintTemp = $('#report-print-temp');
    wrapdetailOrder = $('#selected-detail-order')
    wrapDrawingList = $('#table-sales')

    valPrintType = $('#pdf-style-drawing .button-set.active').val()
    footerDrawingPrint = document.querySelector('#footer-information table')
    selectDrawingPrint = wrapDrawingList.find('tr[data-job-number="' + $('#job_number-info').text() + '"]')
    canvasContent = `
    <section class="wrap-drawing-content">
        <section class="basic-flex">
          <section class="wrap-selected-drawing" onclick="checkedDrawing(this)">
            <button class="checked-button">
                <i class="bi bi-check-lg"></i>
            </button>
            <button class="desc-selected">Drawing Not Selected</button>
          </section>

          <section class="pdf-rotate-drawing" current-angle="0">
            <button onclick="rotationDrawing(this, Math.PI/-2)" class="button-set" value="rotate-left"><i class="bi bi-arrow-counterclockwise"></i> Rotate Left</button>
            <button onclick="rotationDrawing(this,  Math.PI/2)" class="button-set" value="rotate-right"><i class="bi bi-arrow-clockwise"></i> Rotate Right</button>
          </section>

        </section>
        <section class="canvas-content report-print" style="width: 1063px; height: 770px; display: grid; grid-template-rows: max-content 1fr max-content; border: 1px solid black; padding: 0.2rem; margin: 0.5rem;"></section>
    </section>
    `;

    jobNo = $('#job_number-info').text()
    valTreatment = []
    valDrawingId = []
    valDataId = []

    wrapPrintTemp.empty()
    $.each(selectDrawingPrint, function (index, val) {
      no = index + 1
      no = padZero(no, 2)
      drawingId = this.getAttribute('data-drawing')
      getDrawingList = $('tr[data-drawing="' + drawingId + '"]')
      if (getDrawingList.length < 1) return
      custNamePrint = getDrawingList.find('.col-customer_alias').text()
      dueDatePrint = getDrawingList.find('.col-due_date').text()
      dueDatePrint = dueDatePrint.split('/')
      qtyPrint = getDrawingList.find('.col-qty').text()
      specialTreatmentPrint = getDrawingList.find('.col-special_treatment').text()
      productSizePrint = getDrawingList.find('.col-product_size').text()
      productNamePrint = getDrawingList.find('.col-product_name').text()
      pricePrint = getDrawingList.find('.col-price').text()
      poNoPrint = getDrawingList.find('.col-po_no').text()
      drawingIdPrint = getDrawingList.attr('data-drawing')
      treatmentPrint = getDrawingList.find('.col-treatment').attr('data-treatment')
      markingPrint = getDrawingList.find('.col-spec').text()
      matrialPrint = getDrawingList.find('.col-material').text()
      colId = getDrawingList.find('.col-id').attr('data-id')
      valDrawingId.push($(this).attr('data-drawing'))
      valDataId.push(colId)

      //--ADD HEADER DRAWING, DRAWING CONTENT PRINT--
      wrapPrintTemp.append(canvasContent)
      wrapPrintTemp.find('.canvas-content:last').append(`
        <section style="width: 100%; top: 0;" class="header-box-info" id="header-information-${drawingIdPrint}">
          <table style="border-collapse: collapse; width: 100% !important;">
              <tbody>
                <tr>
                  <td rowspan="2" style="width: 70px;" class="barcode-img-print">
                    <div id="barcode-box${drawingIdPrint}">
                      <svg style="display: none;" class="barcode-print" style="margin:3px;" id="barcode${drawingIdPrint}"></svg>
                    </div>
                  </td>
                  <td rowspan="2" colspan="2" style="width: 45px; text-align:center;" class="customer-name-print">${custNamePrint}</td>
                  <td rowspan="2" style="width: 75px; text-align:center;" class="drawing-id-print">${drawingIdPrint}</td>
                  <td rowspan="2" style="width: 70px; text-align:center;" class="qty-print">${qtyPrint} Pcs</td>
                  <td rowspan="2" style="width: 70px; text-align:center;" class="due-date-print">${dueDatePrint[1]}/${dueDatePrint[2]}</td>
                  <td style="width: 120px;" rowspan="2" class="matrial-print">${matrialPrint}</td>
                  <td rowspan="2" style="width: 70px;" class="treatment-print">
                    <section style="display: flex; gap: 0.5rem; justify-content: center; align-items: center;" class="wrap-treatment"> 
                      <div class="treatment-list" value="A"><span>A</span></div>
                      <div class="treatment-list" value="H"><span>H</span></div>
                      <div class="treatment-list" value="N"><span>N</span></div>
                    </section>
                  </td>
                  <td style="width: 85px;" colspan="2" class="product-name-print">${productNamePrint}</td>
                  <td style="width: 100px; text-align:right;" class="price-print">${pricePrint}</td>
                  <td class="no-po-print">${poNoPrint}</td>
                </tr>
                <tr>
                  <td class="special-treatment-print">${specialTreatmentPrint}</td>
                  <td style="width: 60px;" class="product-size-print">${productSizePrint}</td>
                  <td colspan="2" class="marking-print">${markingPrint}</td>
                </tr>
              </tbody>
          </table>
        </section>
    
        <section style="text-align: center;" class="body-box-image" id="body-image-${drawingIdPrint}" data-id="${colId}">
          <canvas style="display: none; max-width: 1050px;" id="canvas-drawing${drawingIdPrint}"></canvas>
        </section>
    
        <section style="width: 100%; bottom: 0;" class="footer-box-info" id="footer-information-${drawingIdPrint}">
          <table style="border-collapse: collapse; width: 100% !important; height: 80px;"><tbody></tbody></table>
        </section>
      `)

      // --ADD TREATMENT SELECT--
      if (treatmentPrint.length > 1) {
        splitTreatmentPrint = treatmentPrint.split(',')
        for (let index = 0; index < splitTreatmentPrint.length; index++) {
          $(`#header-information-${drawingIdPrint} .treatment-list[value="${splitTreatmentPrint[index]}"]`).addClass('active')
        }
      } else {
        $(`#header-information-${drawingIdPrint} .treatment-list[value="${treatmentPrint}"]`).addClass('active')
      }

    })

    // --ADD FOOTER PROCESS DRAWING CONTENT PRINT--
    $('.footer-box-info').each(function () {
      const table = $(this).find('table tbody');
      for (let i = 0; i < 3; i++) {
        const row = $('<tr>');
        for (let j = 0; j < 35; j++) {
          $('<td>').css({
            'border': '1px solid black',
            'width': '30px',
            'height': '15px',
            'padding': '1px',
            'text-align': 'center',
          }).appendTo(row);

        }
        row.appendTo(table);
      }
    });

    $.each(valDrawingId, async function (i, drawingIdPrint) {
      processDataPrint = await loadData('loadOrderProcess', { drawing_id: drawingIdPrint, byOrderOnly: "yes" })
      $.each(processDataPrint.data, function (index, value) {
        footProcessId = value.process_id
        footTargetDate = value.target_date.split("T")[0].replaceAll('-', '/')
        footTargetDate = footTargetDate.split('/')
        $(`#footer-information-${drawingIdPrint}`).find(`tr:nth-child(1) td:nth-child(${index})`).text(footProcessId)
        $(`#footer-information-${drawingIdPrint}`).find(`tr:nth-child(2) td:nth-child(${index})`).text(`${footTargetDate[1]}/${footTargetDate[2]}`)
      })
    })

    // --ADD DRAWING IMAGE--
    $.each(valDataId, async function (index, val) {
      let dataDrawing = await loadData('loadSales', { setDrawing: "yes", id: val })
      $(`.body-box-image[data-id="${val}"]`).append('<img id="drawing-img-'+index+'" class="drawing-img-content" style="width: auto; max-width:1050px; max-height:600px; border: 1px solid #c9c9c9; display: block; margin: auto;" src="' + dataDrawing.data[1].drawing_image + '" alt="">')
    })
    // GENARATE BARCODE FUNCTION
    for (let index = 0; index < valDrawingId.length; index++) {
      JsBarcode("#barcode" + valDrawingId[index] + "", "" + valDrawingId[index] + "", {
        width: 1,
        margin: 0,
        height: 20,
        displayValue: false
      });
    }

    // ADD ID CANVAS PRINT
    $.each(wrapPrintTemp.find('.canvas-content'), function (index, val) {
      no = index + 1
      $(this).attr('id', 'page-canvas-drawing' + valDrawingId[index] + '')
      $(this).closest('.wrap-drawing-content').find('.wrap-selected-drawing').attr('drawing-id', '' + valDrawingId[index] + '')
    })

    setTimeout(async function () {

      // CONVERT SVG BARCODE SVG TO BASE64
      var svgElements = valDrawingId
      for (let index = 0; index < svgElements.length; index++) {
        await getBase64Image(document.querySelector('#barcode' + valDrawingId[index] + '')).then(function (dataURL) {
          document.querySelector('#barcode-box' + valDrawingId[index] + '').innerHTML += `<img style="width: 100%;" src="${dataURL}" alt="">`;
        })
      }

      // STYLE PRINT
      wrapPrintTemp.find('button, span, h2, h3, h4, td, th').css({
        "font-family": "'PT Sans', sans-serif",
        "color": "black",
        "font-size": "9px",
      });
      wrapPrintTemp.find('.header-box-info td, .header-box-info th, .header-box-info span').css({
        "font-family": "'PT Sans', sans-serif",
        "color": "black",
        "font-size": "14px",
        "font-weight": "bold",
      });
      wrapPrintTemp.find('td,th').css({
        "background": "white",
        "border": "1px solid black",
      })
      wrapPrintTemp.find('#footer-information td').css({
        "width": "30px",
        "padding": "1px",
        "text-align": "center",
      })
      wrapPrintTemp.find('.wrap-treatment .treatment-list span').css({
        "margin": "auto",
      })

      wrapPrintTemp.find('.wrap-treatment .treatment-list.active').css({
        "height": "20px",
        "width": "20px",
        "display": "flex",
        "border": "1px solid black",
        "border-radius": "50px"
      })

      wrapPrintTemp.find('.barcode-print').css({
        "display": "none",
      })

      $('.report-print.canvas-content, .header-box-info, .footer-box-info').css({
        "position": "unset",
      })

      resolve('ok')
    })
    resolve('ok')
  })
}

// LOAD ALL PROCESSES BY SELECTED JOB NUMBER ON PRINTING LABEL PROCESSES --ie
function printPdfProcessPreview(act) {
  document.querySelector(modals[4]).classList.remove('print-basket')
  jobNumber = ``
  drawingIdLists = ``
  basket = ``
  drawingLists = `''`
  if (act == "basket") {
    document.querySelector(modals[4]).classList.add('print-basket')
    drawingIdLists = []
    for (const drawing_id in printProcessBasket) { drawingIdLists.push(`'${drawing_id}'`) }
    drawingLists = drawingIdLists.join(', ')
    basket = 'basket'
    if (!drawingLists) drawingLists = `''`
  } else jobNumber = selectedRow.querySelector(`.col-job_number`).getAttribute(`data-job_number`)

  loadData('loadOrderProcess', { job_number: jobNumber, drawing_lists: drawingLists, print: "true", basket: basket, byOrderOnly: "drawing" }).then(function (newData) {
    multipleProcessesJobNumber = {}
    multipleProcessesLists = newData.data
    console.log("Order Process", multipleProcessesLists)
    for (const key in multipleProcessesLists) {
      drawingId = multipleProcessesLists[key]['drawing_id']
      if (!multipleProcessesJobNumber[drawingId]) multipleProcessesJobNumber[drawingId] = []

      multipleProcessesJobNumber[drawingId].push(multipleProcessesLists[key])
    }
    console.log("multipleProcessesJobNumber", multipleProcessesJobNumber)

    openModal(modals[4])
    document.querySelector('#job-number-label-process').innerHTML = ``
    document.querySelector('#header-print-label-process').innerHTML = ``
    if (act != "basket") {
      document.querySelector('#job-number-label-process').innerHTML = `Job Number : <b>${jobNumber}</b>`
      document.querySelector('#header-print-label-process').innerHTML = `${document.querySelector('#customer_name-info').outerHTML}`
      document.querySelector('#header-print-label-process').innerHTML += document.querySelector('#order_date-box').outerHTML
      document.querySelector('#header-print-label-process').innerHTML += document.querySelector('#due_date-box').outerHTML
      document.querySelector('#header-print-label-process').innerHTML += document.querySelector('#delivery_date-box').outerHTML
      document.querySelector('#header-print-label-process').innerHTML += document.querySelector('#po_no-box').outerHTML
      document.querySelector('#header-print-label-process').innerHTML += (document.querySelector('#drawing_count-box').outerHTML).split(" <i")[0]
    }

    document.querySelector('#content-print-label-process').innerHTML = ``;
    for (const drawing_id in multipleProcessesJobNumber) {
      const customerName = multipleProcessesJobNumber[drawing_id][0]['customer_name'];
      const productName = multipleProcessesJobNumber[drawing_id][0]['product_name'];
      const processCount = multipleProcessesJobNumber[drawing_id].length;

      const isSelected = act === "basket" ? 'selected' : ''; 
      document.querySelector('#content-print-label-process').innerHTML += `
        <div class="box-label-drawing ${isSelected}" data-drawing_id="${drawing_id}">
          <span data-col="customer_name">${customerName}</span>
          <span data-col="drawing_id">${drawing_id}</span>
          <span data-col="product_name">${productName}</span>
          <span>Total Processes : ${processCount}</span>
        </div>
      `;
    }

    document.querySelectorAll('.box-label-drawing').forEach(box => {
      box.onclick = function () { box.classList.toggle('selected') }
    })
  })
}

// GENERATE PRINT LABEL PROCESS BY SELECTED DRAWING --ir 
async function generatePrintProcess() {
  if (document.querySelectorAll('.box-label-drawing.selected').length < 1) {
    Swal.fire(
      'Hold on!',
      'Please select drawing id / product name first before print label process.',
      'info',
    )
    return
  }
  multipleProcessesJobNumberAfter = structuredClone(multipleProcessesJobNumber)
  document.querySelectorAll('.box-label-drawing').forEach(box => {
    if (box.classList.contains('selected')) return
    selectedDrawingId = box.getAttribute('data-drawing_id')
    console.log(selectedDrawingId)
    delete multipleProcessesJobNumberAfter[selectedDrawingId]
  })

  openLoader()
  $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-0-4-1.min.js"></script></div>')
  wrapPrintProcess = document.getElementById('print-pdf-process')
  canvasPrintProcess = '<section class="canvas-content report-print" style="height: 1066px; width: 778px; display: grid; grid-auto-rows: max-content; gap:0.5rem; padding: 0.5rem;">'

  console.log("multipleProcessesJobNumberAfter After", multipleProcessesJobNumberAfter)

  wrapPrintProcess.innerHTML = ''
  no = 0
  for (const key in multipleProcessesJobNumberAfter) {
    no++
    processJobNo = multipleProcessesJobNumberAfter[key].reverse()

    console.log(' multipleProcessesJobNumberAfter[key].reverse()', multipleProcessesJobNumberAfter[key].reverse())
    console.log(' multipleProcessesJobNumberAfter[key]', multipleProcessesJobNumberAfter[key])
    customerName = document.querySelector('.box-label-drawing:nth-child(' + no + ') span[data-col="customer_name"]').textContent
    headerPrintProcess = `
      <section class="header-content-print">
        <p style="font-size: 16px; font-weight: bold; text-align: center;">${processJobNo.length} Barcode Process</p>
          <table style="border-collapse: collapse; width: 100% !important;">
            <tbody>
              <tr>
                <td id="drawing-id=process-print" style="border: 1px solid black; width: 50%;">Job Number : <span>${key}</span></td>
                <td id="customer-name-process-print" class="customer-name-title" style="border: 1px solid black; width: 50%;"> Customer Name : <span>${customerName}</span></td>
              </tr>
            </tbody>
          </table>
      </section>
      <section class="wrap-barcode-process" style="display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: max-content; gap:0.8px;"> </section>
    `

    // --SET BOX LABEL PROCESS--
    wrapPrintProcess.innerHTML += canvasPrintProcess
    wrapPrintProcess.querySelector('.canvas-content:last-child').innerHTML += headerPrintProcess
    wrapPrintProcess.querySelector('.canvas-content:last-child .wrap-barcode-process:last-child').innerHTML += '<section class="wrap-barcode-label"></section>'

    processJobNo.sort((a, b) => b.order_process - a.order_process);
    console.log('processJobNo', processJobNo)
    processJobNo.forEach(async (item, index) => {
      targetDateProcess = item.target_date.split('T')
      orderProcess = item.order_process

      if (index % 16 === 0 && index > 0) {
        wrapPrintProcess.innerHTML += canvasPrintProcess
        wrapPrintProcess.querySelector('.canvas-content:last-child').innerHTML += headerPrintProcess
      }
      if (index % 8 === 0 && index > 0) {
        wrapPrintProcess.querySelector('.canvas-content:last-child .wrap-barcode-process:last-child').innerHTML += '<section class="wrap-barcode-label"></section>'
      }

      // SET CONTENT LABEL PROCESS
      wrapPrintProcess.querySelector('.canvas-content:last-child .wrap-barcode-label:last-child').innerHTML += `
      <section class="process-box-print" style="border: 1px solid black; padding: 5px; height: 105px; display: grid; grid-template-rows: max-content 1fr;">
        <section style="margin-bottom: 0.5rem; display: grid; grid-template-columns: max-content 1fr; align-items: center; gap:4px;">
          <div style="width: 20px; height: 20px; border-radius: 100px; border: 1px solid black; display: grid;">
            <span style="margin: auto;">${orderProcess}</span>
          </div>
          <section style="justify-content: center; display: grid;">
            <div class="wrap-barcode" id="barcode-box-${orderProcess}-${item.drawing_id}-${item.process_id}">
              <svg style="display: none;" class="barcode-print" style="margin:3px;" id="barcode-${item.drawing_id}-${item.process_id}-${orderProcess}"></svg>
            </div>
          </section>
        </section>
        <table style="border-collapse: collapse; width: 100% !important; height: 100%;">
          <thead>
            <tr>
              <th style="border: 1px solid black; width: 50%;">Process Name</th>
              <th style="border: 1px solid black; width: 30%;">Target Date</th>
              <th style="border: 1px solid black; width: 20%;">QTY</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align: center; border: 1px solid black;">${item.process_alias}</td>
              <td style="text-align: center; border: 1px solid black;">${targetDateProcess[0].replaceAll('-', '/')}</td>
              <td style="text-align: center; border: 1px solid black;">${item.qty_process}</td>
            </tr>
          </tbody>
        </table>
      </section>`

      // GENARATE BARCODE FUNCTION// GENARATE BARCODE FUNCTION
      barcodeValue = `${item.drawing_id}-${item.process_id}-${orderProcess}`
      JsBarcode(`#barcode-${barcodeValue}`, `${barcodeValue}`, {
        width: 3,
        height: 24,
        fontSize: 14,
        displayValue: false
      });
    })
  }

  // ADD ID CANVAS PRINT
  canvasContents = document.querySelectorAll('#print-pdf-process .canvas-content');
  canvasContents.forEach((element, index) => {
    let no = index + 1;
    element.setAttribute('id', 'page-canvas' + no);
  });

  // ADD ID BARCODE PRINT
  document.querySelectorAll('.wrap-barcode').forEach((boxBarcode, index) => {
    boxBarcode.setAttribute("id", `box-barcode-${index + 1}`)
    boxBarcode.querySelector('.barcode-print').setAttribute("id", `barcode-content-${index + 1}`)
  })

  setTimeout(async function () {
    // CONVERT SVG BARCODE SVG TO BASE64
    var svgElements = document.querySelectorAll('.wrap-barcode')
    for (let index = 0; index < svgElements.length; index++) {
      indexOrder = index + 1
      await getBase64Image(document.querySelector('#barcode-content-' + indexOrder + '')).then(function (dataURL) {
        console.log(dataURL);
        document.querySelector('#box-barcode-' + indexOrder + '').innerHTML += `<img style="width: 100%;" src="${dataURL}" alt="">`;
        document.querySelector('#barcode-content-' + indexOrder + '').style.display = 'none'
      })
    }

    // STYLE PRINT
    wrapPrintProcess = $('#print-pdf-process')
    wrapPrintProcess.find('button, span, h2, h3, h4, td, th').css({
      "font-family": "'PT Sans', sans-serif",
      "color": "black",
      "font-size": "11px",
    });
    wrapPrintProcess.find('td,th').css({
      "background": "transparent",
    })
    wrapPrintProcess.find('.barcode-print').css({
      "display": "none",
    })

    // PRINT PDF CONTENT
    $('.content-wrap .row-plugin').remove();
    $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-1-4-1.min.js"></script> <script src="../../assets/plugins/jspdf/jspdf-2-5-1.umd.min.js"></script></div>');

    countPage = wrapPrintProcess.find('.canvas-content').length
    canvasName = 'page-canvas'
    canvasType = 'P'
    fileType = 'fileTab'
    fileName = false
    await generateMultipelProcessPDF(canvasName, canvasType, countPage, fileType, fileName)

    // AFTER PRINT
    $('.row-plugin').remove();

    setTimeout(() => {
      closeLoader();
    }, 3000);
  }, 2000);
}

async function generateMultipelProcessPDF(canvasName, canvasType, countPage, fileType, fileName) {
  return new Promise(async (resolve, reject) => {
    await setTimeout(async () => {
      var jsPDF = window.jspdf.jsPDF;
      const ttlPage = countPage
      if (canvasType == 'L') {
        var PDF_Width = 1084.717
        var PDF_Height = 793.70
        var doc = new jsPDF('L', 'px', [PDF_Width, PDF_Height])
      }
      if (canvasType == 'P') {
        var PDF_Width = 793.70
        var PDF_Height = 1084.717
        var doc = new jsPDF('P', 'px', [PDF_Width, PDF_Height])
      }

      for (let i = 0; i < ttlPage; i++) {
        if (i > 0) {
          doc.addPage();
        }
        const pageElement = await document.getElementById(`${canvasName}${i + 1}`);
        const yPosition = i * PDF_Height;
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

async function printPdfDrawingPreview(el) {
  openLoader()
  if ($(el).val() == 'preview') {
    await printPdfDrawing().then(async (resolve) => {
      await setTimeout(async () => {
        await new Promise((resolve, reject) => {
          $('#preview-print-content').empty()
          contentPrintDrawing = $('#report-print-temp').clone()
          $('#preview-print-content').append('<section><section style="background: white;" class="wrap-drawing-print"></section></section>')
          $('#preview-print-content .wrap-drawing-print').append(contentPrintDrawing.html())
          $('#modal-print-preview').addClass('show')
          openModal(modals[3])
          setTimeout(()=>{
            $('.header-print-preview .button-set.active').trigger('click')
            $('#select-all-drawing').trigger('click')
            resolve('ok')
          }, 3000)
        })
        closeLoader();
      }, 2000);
    })
  }

  // ACTIVE CLASS TYPE PRINT
  if ($(el).val() == 'fit' || $(el).val() == 'fill') {
    $('#pdf-style-drawing .button-set').removeClass('active')
    $(el).addClass('active')
    closeLoader();
  }

  if ($(el).val() == 'show' || $(el).val() == 'hide') {
    $('#pdf-barcode .button-set').removeClass('active')
    $(el).addClass('active')
    closeLoader();
  }

  // TYPE STYLE PRINT DRAWING
  if ($(el).val() == 'fit' || $(el).val() == 'preview') {
    $('.report-print.canvas-content, .header-box-info, .footer-box-info').css({
      "position": "unset",
    })

    $.each($('.body-box-image img'), function () {
      $(this).css({
        "max-width": "1050px",
        "max-height": "600px",
      })
    })
  }

  if ($(el).val() == 'fill') {
    $('.report-print.canvas-content').css({
      "position": "relative",
    })
    $('.header-box-info, .footer-box-info').css({
      "position": "absolute",
    })
    $('.body-box-image img, .body-box-image').css({
      "max-width": "1058px",
      "max-height": "750px",
    })
  }

  if ($(el).val() == 'show') {
    $('.report-print.canvas-content .barcode-img-print').css({
      "display": "table-cell",
    })
  }
  if ($(el).val() == 'hide') {
    $('.report-print.canvas-content .barcode-img-print').css({
      "display": "none",
    })
  }

  if ($(el).val() == 'generatePdf') {
    // PRINT PDF CONTENT
    selectValDrawing = []
    $.each($('.checked-button.active'), function () {
      selectValDrawing.push($(this).closest('.wrap-selected-drawing').attr('drawing-id'))
    })

    $('.content-wrap .row-plugin').remove();
    $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-1-4-1.min.js"></script> <script src="../../assets/plugins/jspdf/jspdf-2-5-1.umd.min.js"></script></div>');
    countPage = selectValDrawing.length
    canvasName = 'page-canvas-drawing'
    canvasType = 'L'
    fileType = 'filePdf'
    fileName = `${$('#job_number-info').text()}_${$('#po_no-info').text()}_${$('#customer_name-info').text()}`
    await generateMultipelPDF(canvasName, canvasType, countPage, fileType, fileName, selectValDrawing)
    console.log('selectValDrawing', selectValDrawing)
    // AFTER PRINT
    $('.row-plugin').remove();
    $('.content-wrap').removeClass('fixed')

    setTimeout(() => {
      closeLoader();
    }, 3000);
  }
}

document.querySelectorAll('.selected-print-drawing').forEach(selectBox => {
  selectBox.onclick = function () {
    drawingListPrint = document.querySelectorAll('#preview-print-content .wrap-selected-drawing')
    drawingListPrint.forEach(list => {
      list.querySelector('.checked-button').classList.remove('active')
      list.querySelector('.desc-selected').textContent = 'Drawing No Selected'
      if (selectBox.value == "select") {
        list.querySelector('.checked-button').classList.add('active')
        list.querySelector('.desc-selected').textContent = 'Drawing Selected'
      }
    })
  }
})

async function printPdfProcess() {
  if (document.querySelectorAll('.process-box:not(.head):not(.button-set)').length < 1) {
    Swal.fire(
      'Hold on!',
      'There are no process on this drawing order.',
      'info',
    )
    return
  }
  openLoader()

  $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-0-4-1.min.js"></script></div>')

  wrapPrintProcess = $('#print-pdf-process')
  canvasPrintProcess = '<section class="canvas-content report-print" style="height: 1066px; width: 778px; display: grid; grid-auto-rows: max-content; gap:0.5rem; padding: 0.5rem;">'
  headerPrintProcess = `
    <section class="header-content-print">
      <p style="font-size: 16px; font-weight: bold; text-align: center;">${$('#process-lists-title label').text()} Barcode Process</p>
        <table style="border-collapse: collapse; width: 100% !important;">
          <tbody>
            <tr>
            <td id="drawing-id=process-print" style="border: 1px solid black; width: 50%;">Job Number : <span>${$('#drawing_id-info').text()}</span></td>
            <td id="customer-name-process-print" class="customer-name-title" style="border: 1px solid black; width: 50%;"> Customer Name : <span>${$('#customer_name-info').text()}</span></td>
            </tr>
          </tbody>
        </table>
    </section>
    <section class="wrap-barcode-process" style="display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: max-content; gap:0.8px;"> </section>
  `

  wrapPrintProcess.empty()

  wrapProcessList = $('#process-lists-detail')
  processCode = []
  const orderProcessNo = wrapProcessList.find('.process-box:not(.head) .order-sort').map(function () { return $(this).text(); }).get().reverse();

  wrapPrintProcess.append(canvasPrintProcess)
  wrapPrintProcess.find('.canvas-content:last').append(headerPrintProcess)
  wrapPrintProcess.find('.canvas-content:last .wrap-barcode-process:last').append('<section class="wrap-barcode-label"></section>')
  $.each(orderProcessNo, function (index, val) {
    processContent = wrapProcessList.find('.process-box[data-order="' + val + '"]')
    processCode.push(`${processContent.find('.process-code-text').text()}-${processContent.find('.order-sort').text()}`)

    if (index % 16 === 0 && index > 0) {
      wrapPrintProcess.append(canvasPrintProcess)
      wrapPrintProcess.find('.canvas-content:last').append(headerPrintProcess)
    }
    if (index % 8 === 0 && index > 0) {
      wrapPrintProcess.find('.canvas-content:last .wrap-barcode-process:last').append('<section class="wrap-barcode-label"></section>')
    }

    wrapLabelContent = wrapPrintProcess.find('.canvas-content:last .wrap-barcode-label:last')
    wrapLabelContent.append(`
      <section class="process-box-print" style="border: 1px solid black; padding: 5px; height: 105px; display: grid; grid-template-rows: max-content 1fr;">
        <section style="margin-bottom: 0.5rem; display: grid; grid-template-columns: max-content 1fr; align-items: center; gap:4px;">
          <div style="width: 20px; height: 20px; border-radius: 100px; border: 1px solid black; display: grid;">
            <span style="margin: auto;">${processContent.find('.order-sort').text()}</span>
          </div>
          <section style="justify-content: center; display: grid;">
            <div id="barcode-box${processContent.find('.order-sort').text()}">
              <svg style="display: none;" class="barcode-print" style="margin:3px;" id="barcode${processContent.find('.order-sort').text()}"></svg>
            </div>
          </section>
        </section>
        <table style="border-collapse: collapse; width: 100% !important; height: 100%;">
          <thead>
            <tr>
              <th style="border: 1px solid black; width: 50%;">Process Name</th>
              <th style="border: 1px solid black; width: 30%;">Target Date</th>
              <th style="border: 1px solid black; width: 20%;">QTY</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align: center; border: 1px solid black;">${processContent.find('.process-name-text').text()}</td>
              <td style="text-align: center; border: 1px solid black;">${processContent.find('.process-target-text').text()}</td>
              <td style="text-align: center; border: 1px solid black;">${$('#qty-info').text()}</td>
            </tr>
          </tbody>
        </table>
      </section>`)
  })

  // ADD ID CANVAS PRINT
  $.each(wrapPrintProcess.find('.canvas-content'), function (index, val) {
    no = index + 1
    $(this).attr('id', 'page-canvas' + no + '')
  })

  // GENARATE BARCODE FUNCTION
  for (let index = 0; index < $('#process-lists-detail').find('.process-box').not('.process-box.head').length; index++) {
    JsBarcode("#barcode" + orderProcessNo[index] + "", "" + $('#drawing_id-info').text() + "-" + processCode[index] + "", {
      width: 3,
      height: 24,
      margin: 0,
      fontSize: 14,
      displayValue: false
    });
  }

  setTimeout(async function () {

    // CONVERT SVG BARCODE SVG TO BASE64
    var svgElements = document.querySelectorAll('.barcode-print')
    for (let index = 0; index < svgElements.length; index++) {
      await getBase64Image(document.querySelector('#barcode' + orderProcessNo[index] + '')).then(function (dataURL) {
        console.log(dataURL);
        document.querySelector('#barcode-box' + orderProcessNo[index] + '').innerHTML += `<img style="width: 100%;" src="${dataURL}" alt="">`;
      })
    }

    // STYLE PRINT
    wrapPrintProcess.find('button, span, h2, h3, h4, td, th').css({
      "font-family": "'PT Sans', sans-serif",
      "color": "black",
      "font-size": "11px",
    });
    wrapPrintProcess.find('td,th').css({
      "background": "transparent",
    })
    wrapPrintProcess.find('.barcode-print').css({
      "display": "none",
    })

    // PRINT PDF CONTENT
    $('.content-wrap .row-plugin').remove();
    $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-1-4-1.min.js"></script> <script src="../../assets/plugins/jspdf/jspdf-2-5-1.umd.min.js"></script></div>');

    countPage = wrapPrintProcess.find('.canvas-content').length
    canvasName = 'page-canvas'
    canvasType = 'P'
    fileType = 'fileTab'
    fileName = false
    await generateMultipelProcessPDF(canvasName, canvasType, countPage, fileType, fileName)

    // AFTER PRINT
    $('.row-plugin').remove();
    $('.content-wrap').removeClass('fixed')

    setTimeout(() => {
      closeLoader();
    }, 3000);
  }, 2000);
}

function getConvertElement(el, imgScreen) {
  return new Promise((resolve, reject) => {
    html2canvas(el, {
      onrendered: function (canvas_2) {
        var imgs = canvas_2.toDataURL()
        var img = document.querySelector('.' + imgScreen + '')
        img.src = imgs
        resolve()
      }
    })
  })
}

async function generateMultipelPDF(canvasName, canvasType, countPage, fileType, fileName, selectValDrawing) {
  return new Promise(async (resolve, reject) => {
    await setTimeout(async () => {
      var jsPDF = window.jspdf.jsPDF;
      const ttlPage = countPage
      if (canvasType == 'L') {
        var PDF_Width = 1084.717
        var PDF_Height = 793.70
        var doc = new jsPDF('L', 'px', [PDF_Width, PDF_Height])
      }
      if (canvasType == 'P') {
        var PDF_Width = 793.70
        var PDF_Height = 1084.717
        var doc = new jsPDF('P', 'px', [PDF_Width, PDF_Height])
      }

      for (let i = 0; i < ttlPage; i++) {
        if (i > 0) {
          doc.addPage();
        }
        const pageElement = await document.getElementById(`${canvasName}${selectValDrawing[i]}`);
        const yPosition = i * PDF_Height;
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

function printExcelSalesList(el, tableName) {

  // GET CONTENT TABLE
  var tableContent = $("#" + tableName).clone();
  var wrapTablePrint = $('#wrap-tabel-print table');
  tableTbody = wrapTablePrint.find('tbody')
  tableThead = wrapTablePrint.find('thead')
  printType = $(el).attr('value')

  wrapTablePrint.find('thead, tbody').empty()

  tableThead.append(`
    <tr>
      <th>No</th>
      <th>Status Order</th>
      <th>Job Number</th>
      <th>Order Date</th>
      <th>Plan Delivery</th>
      <th>PO No / Job Name</th>
      <th>Customer Id</th>
      <th>Id</th>
      <th>Customer</th>
      <th>Product</th>
      <th>Qty</th>
      <th>Price</th>
      <th>Amount</th>
      <th>Actual Delivery</th>
      <th>Type</th>
      <th>Size</th>
      <th>Treatment</th>
      <th>Material</th>
      <th>Marking</th>
      <th>QTTY Drawing</th>
    </tr>
  `)

  $.each($(`#${tableName}`).find('tbody tr'), function (index) {
    no = index + 1
    statusOrder = $(this).find('.col-status_order button').text()
    jobNo = $(this).find('.col-job_number').text()
    orderDate = $(this).find('.col-order_date').text()
    planDate = $(this).find('.col-due_date').text()
    poNo = $(this).find('.col-po_no').text()
    custId = $(this).find('.col-customer_id').text()
    drawingId = $(this).find('.col-drawing_id').text()
    custName = $(this).find('.col-customer_name').text()
    productName = $(this).find('.col-product_name').text()
    qty = $(this).find('.col-qty').text()
    price = $(this).find('.col-price').text()
    amount = $(this).find('.col-amount').text()
    delivery = $(this).find('.col-delivery_date').text()
    productType = $(this).find('.col-product_type').text()
    productSize = $(this).find('.col-product_size').text()
    treatment = $(this).find('.col-treatment').text()
    matrial = $(this).find('.col-material').text()
    marking = $(this).find('.col-spec').text()
    drwingCount = $(this).find('.col-drawing_count').text()

    tableTbody.append('<tr></tr>')
    tableTbody.find('tr:last')
      .append(`<td>${no}</td>`)
      .append(`<td>${statusOrder}</td>`)
      .append(`<td>${jobNo}</td>`)
      .append(`<td>${orderDate}</td>`)
      .append(`<td>${planDate}</td>`)
      .append(`<td>${poNo}</td>`)
      .append(`<td class="center-text">${custId}</td>`)
      .append(`<td class="center-text">${drawingId}</td>`)
      .append(`<td>${custName}</td>`)
      .append(`<td>${productName} (${productSize})</td>`)
      .append(`<td class="center-text">${qty}</td>`)
      .append(`<td>Rp${price}</td>`)
      .append(`<td>Rp${amount}</td>`)
      .append(`<td>${delivery}</td>`)
      .append(`<td>${productType}</td>`)
      .append(`<td>${productSize}</td>`)
      .append(`<td>${treatment}</td>`)
      .append(`<td>${matrial}</td>`)
      .append(`<td>${marking}</td>`)
      .append(`<td class="center-text">${drwingCount}</td>`)
  })
  // wrapTablePrint.find('tbody').html(tableContent.find('tbody').html());

  // ADD STYLE CONTENT TABLE
  tableTbody.find('td').css({
    "vertical-align": "middle",
    "font-size": "16px",
  })
  tableTbody.find('.center-text').css({
    "text-align": "center",
  })
  wrapTablePrint.find('.no-border').css('border', '0')

  //  EXPORT EXCEL FUNCTION
  textNameFile = `Sales List (${filterPeriodSalesStart.value} - ${filterPeriodSalesEnd.value})`

  exportToExcel(wrapTablePrint.attr('id'), textNameFile)
}

var image = new Image();

async function drawRotated(angle, drawingCanvasId, drawingContentId) {
  return new Promise((resolve, reject) => {
    var canvas = document.getElementById(`${drawingCanvasId}`);
    var ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = angle % (Math.PI) === 0 ? image.width : image.height;
    canvas.height = angle % (Math.PI) === 0 ? image.height : image.width;
  
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(angle);
    ctx.drawImage(image, -image.width / 2, -image.height / 2);
    ctx.restore();
  
    // Output the rotated image as base64 to the console
    var dataURL = canvas.toDataURL();
    document.querySelector(`#report-print-temp #${drawingContentId}`).setAttribute('src', dataURL)
    document.querySelector(`#modal-print-preview #${drawingContentId}`).setAttribute('src', dataURL)
    resolve('ok')
  })
}

var currentAngle = 0;
async function rotationDrawing(el, rotateVal){
  openLoader()
  drawingPreview = document.getElementById('preview-print-content')

  if (el.value == 'landscape' || el.value == 'potrait'){
    document.querySelectorAll('#rotation-drawing .button-set.active').forEach(button => {
      button.classList.remove('active');
    });
    el.classList.add('active');
    currentAngle = rotateVal

    drawingPreview.querySelectorAll('.drawing-img-content').forEach(async drawingItem => {
      imgWidth = drawingItem.width;
      imgHeight = drawingItem.height
      drawing = drawingItem.getAttribute('src')
      drawingCanvasId = drawingItem.closest('.body-box-image').querySelector('canvas').getAttribute('id')
      drawingContentId = drawingItem.getAttribute('id')
      shouldRotate = el.value === 'landscape' ? imgHeight > imgWidth : imgHeight < imgWidth

      drawingItem.closest('.wrap-drawing-content').querySelector('.pdf-rotate-drawing').setAttribute('current-angle', currentAngle);
      if (shouldRotate) {
        image.src = drawing
        await drawRotated(currentAngle, drawingCanvasId, drawingContentId)
      }
    });
  }

  if (el.value == 'rotate-left' || el.value == 'rotate-right'){
    var currentSection = el.closest('.pdf-rotate-drawing')
    currentAngle = parseFloat(currentSection.getAttribute('current-angle'))
    currentAngle += rotateVal; // Menambahkan nilai rotasi

    if (currentAngle >= 2 * Math.PI || currentAngle <= -2 * Math.PI) {
      currentAngle = 0
    }

    document.querySelectorAll('#rotation-drawing .button-set.active').forEach(button => {
      button.classList.remove('active');
    });
    currentAngle = rotateVal
    var drawingIdVal = el.closest('.wrap-drawing-content').querySelector('.drawing-img-content').getAttribute('id');
    var drawingItem = drawingPreview.querySelector(`.drawing-img-content[id="${drawingIdVal}"]`);

    if (drawingItem) {
      var imgWidth = drawingItem.width;
      var imgHeight = drawingItem.height;
      var drawing = drawingItem.getAttribute('src');
      var drawingCanvasId = drawingItem.closest('.body-box-image').querySelector('canvas').getAttribute('id');
      var drawingContentId = drawingItem.getAttribute('id');

      drawingItem.closest('.wrap-drawing-content').querySelector('.pdf-rotate-drawing').setAttribute('current-angle', currentAngle);
      image.src = drawing;
      console.log('rotateVal', rotateVal);
      console.log(currentAngle, drawingCanvasId, drawingContentId);
      await drawRotated(currentAngle, drawingCanvasId, drawingContentId);
    }

  }

  setTimeout(() => {
    closeLoader();
  }, 2000);
}

loadData('loadPoList').done(function (newData) {
  let poLists = newData.map(item => ({
    poNo: item.po_no,
    idQuotation: item.id_quotation
  }));
  console.log(poLists);

  if (!poLists) {
    console.error("No PO list data received");
    return;
  }

  let poListElement = document.querySelector('#sales-po-no-field');
  poListElement.innerHTML = `<option value="" data-id_quotation="">-- Select PO Number --</option>`;

  for (let i = 0; i < poLists.length; i++) {
    poListElement.innerHTML += `<option value="${poLists[i].poNo}" data-id_quotation="${poLists[i].idQuotation}">${poLists[i].poNo}</option>`;
  }

  setPluginSelect2($('#sales-po-no-field'));
  setZoomContent();
});

function getDataPo() {
  let poNo = document.querySelector('#sales-po-no-field').value;
  let idQuotation = $('#sales-po-no-field').find('option[value="'+poNo+'"]').attr('data-id_quotation');

  loadData('getPohd', { po_no: poNo, id_quotation: idQuotation })
    .then(data => {
      console.log('Data:', data);

      if (!data || Object.keys(data).length === 0) {
        console.error('No data received or data is empty');
        return;
      }

      dataNewOrder = data.data
      orderDate = dataNewOrder[1].order_date.split(' ')
      dueDate = dataNewOrder[1].due_date.split(' ')
      console.log('orderDate', orderDate[0])
      console.log('dataNewOrder ', dataNewOrder )
      console.log('dataNewOrder[1].customer_name', dataNewOrder[1].customer_name)
      document.getElementById('sales-customer-name').innerHTML = dataNewOrder[1].customer_name
      document.getElementById('sales-order-date-field').value = orderDate[0]
      document.getElementById('sales-due-date-field').value = dueDate[0]

    })
    .catch(error => {
      console.error('Error:', error);
    });
}

// Event listener untuk memuat data saat nomor PO dipilih --repi
document.getElementById('sales-po-no-field').addEventListener('change', function() {
  let poNo = this.value;
  loadDataByPo(poNo);
});

function generateHd() {
  let poNo = document.getElementById('sales-po-no-field').value;
  let idQuotation = $('#sales-po-no-field').find('option[value="' + poNo + '"]').attr('data-id_quotation');
  let jobNumber = document.querySelector('#job-number-order').getAttribute('data-job_number');


  Swal.fire({
    title: "Hold on!",
    html: `Are you sure`,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: colorThemes["b7-clr-org-1"],
    cancelButtonColor: colorThemes["b7-clr-blu-2"],
    // confirmButtonText: "Yes!",
    confirmButtonText: `Yes, Ganerate this!`,
    confirmButtonAriaLabel: 'Update!',
    cancelButtonText: '<i class="fa fa-times"></i> Cancel.',
    cancelButtonAriaLabel: 'Cancel',
  }).then((result) => {
    if (result.isConfirmed) {
      $.ajax({
        url: 'genHdSales',
        type: 'POST',
        dataType: "JSON",
        data: {
          poNo: poNo,
          idQuo: idQuotation,
          jobNumber: jobNumber,
        }, beforeSend: function () {
          openLoader()
        }, success: function (data) {
          if (data == "success") {
            Swal.fire({
              title: '<strong>Success</strong>',
              icon: 'success',
              html: `Generate Successfully!`
            })
            uploadDrawing(poNo, idQuotation)
          } else {
            Swal.fire({
              title: '<strong>Hold on!</strong>',
              icon: 'warning',
              html: `Generate Failed!`
            })
          }
        }, complete: function () {
          closeLoader()
          document.getElementById('btn-close-order').click()
          setSales();
        }
      })
    }
    else if (result.dismiss === Swal.DismissReason.cancel) {
     
    }
  })

  console.log('Data to be sent:', { poNo, idQuotation, jobNumber })
}

// TRIGGER OPEN MODAL ADD ORDER SALES --ir
function addOrderModal(value) {
  if (!checkPrivileged('insert', 'sales_lists')) return false;

  document.querySelector('#sales-update-info h2').innerHTML = `${firstUppercase(value)} New Order`;

  document.querySelector('#job-number-order').setAttribute('data-job_number', '');
  document.querySelector('#job-number-order').innerHTML = '';
  document.querySelector('#sales-po-no-field').value = '';
  document.querySelector('#sales-order-date-field').value = '';
  document.querySelector('#sales-due-date-field').value = '';
  document.querySelector('#sales-customer-field').value = '';
  document.querySelector('#sales-product-name-field').value = '';
  document.querySelector('#sales-product-type-field').value = '';
  document.querySelector('#sales-product-size-field').value = '';
  document.querySelector('#sales-qty-field').value = '';
  document.querySelector('#sales-price-field').value = '';
  document.querySelector('#sales-spec-field').value = '';

  orderDateField.value = returnSelectedDateConvert(new Date(), 'ymd');
  setJobNumber(orderDateField.value);

  openModal(modals[0]);
  uploadDrawingLists = {};
  generateHeaderLists= {};
  modalAddSales.classList.remove('uploaded');

  document.querySelector('#drawing-lists').innerHTML = '';
  document.querySelector('#drawing-preview').innerHTML = '';
}

// FUNCTION TO ADD NEW ORDER AND ITS DRAWINGS --ir
function addOrder(act) {
  if (!checkPrivileged('insert', 'sales_lists')) return false

  // CHECK HEADER FIELD --ir
  let isAllInputed = checkFieldAreInputedOnGroup('#header-info-order', [])
  if (!isAllInputed) {
    Swal.fire({
      title: 'Hold on!',
      text: 'Please type header info first !',
      icon: 'info',
    })
    return
  }

  // CHECK PRODUCT FIELD --ir
  isAllInputed = checkFieldAreInputedOnGroup('#drawing-detail-infos', ['sales-special-treatment-field'])
  if (!isAllInputed && document.querySelectorAll('.treatment-opt.active').length < 1) {
    Swal.fire({
      title: 'Hold on!',
      text: 'Please type product detail first !',
      icon: 'info',
    })
    return
  }

  jobNumber = document.querySelector('#job-number-order').getAttribute('data-job_number')
  poNo = document.querySelector('#sales-po-no-field').value
  orderDate = document.querySelector('#sales-order-date-field').value
  dueDate = document.querySelector('#sales-due-date-field').value
  customerId = document.querySelector('#sales-customer-field').value
  customerName = getSelectedOptionText(document.querySelector('#sales-customer-field'))

  // CHECK ALL PRODUCT INFO ON EACH SELECTED DRAWING --ir
  for (const key in uploadDrawingLists) {
    for (const field in uploadDrawingLists[key]) {
      if (field == "special_treatment") continue
      if (!uploadDrawingLists[key][field]) {
        Swal.fire({
          title: 'Hold on!',
          text: `Please type product detail on drawing ${key} !`,
          icon: 'info',
        })
        return
      }
    }
  }

  infoSwal = `<span>Job Number : <b> ${jobNumber} </b></span><br> `
  infoSwal += `<span>Po No / Job Name : <b> ${poNo} </b></span><br>`
  infoSwal += `<span>Customer : <b> ${customerName} </b></span><br> `
  infoSwal += `<span>Order Date : <b> ${returnSelectedDateConvert(orderDate, 'ymdTextShort')} </b></span><br> `
  infoSwal += `<span>Due Date : <b> ${returnSelectedDateConvert(dueDate, 'ymdTextShort')} </b></span><br> `

  iconSwal = `<i class="fa fa-plus"></i>`
  statusSuccess = {}

  Swal.fire({
    title: "Hold on!",
    html: `Are you sure to ` + act + ` this new order? <br><br>` + infoSwal,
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
        url: 'addSales',
        type: 'POST',
        // async: false,
        dataType: "JSON",
        data: {
          job_number: jobNumber,
          act: "check",
        }, beforeSend: function () {
          openLoader()
        }, success: function (data) {
          if (data == "success") {
            for (const idKey in uploadDrawingLists) {
              $.ajax({
                url: 'addSales',
                type: 'POST',
                async: false,
                dataType: "JSON",
                data: {
                  job_number: jobNumber,
                  po_no: poNo,
                  order_date: orderDate,
                  due_date: dueDate,
                  customer_id: customerId,
                  customer_name: customerName,
                  product_name: uploadDrawingLists[idKey]['product_name'],
                  product_type: uploadDrawingLists[idKey]['product_type'],
                  product_size: uploadDrawingLists[idKey]['product_size'],
                  qty: uploadDrawingLists[idKey]['qty'],
                  price: uploadDrawingLists[idKey]['price'],
                  spec: uploadDrawingLists[idKey]['spec'],
                  drawing_id: `${jobNumber}-${padZero(idKey, 2)}`,
                  drawing_image: uploadDrawingLists[idKey]['drawing_base_64'],
                  treatment: uploadDrawingLists[idKey]['treatment'],
                  special_treatment: uploadDrawingLists[idKey]['special_treatment'] ? uploadDrawingLists[idKey]['special_treatment'] : '-',
                  material: uploadDrawingLists[idKey]['material'],
                  act: act,
                },
                beforeSend: function () {
                }, success: function (data) {
                  statusSuccess[idKey] = data
                }, complete: function () {
                }
              })
            }
            closeModal()

            // ADDING INFO STATUS ALERT ON EACH UPLOADED DRAWING LISTS --ir
            htmlSwal = `<br>` + infoSwal
            htmlSwal += `
              <table>
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Product Name</th>
                    <th>Drawing Id</th>
                    <th>Drawing Image</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
            `

            for (const key in uploadDrawingLists) {
              iconStatus = `fa fa-check-circle`
              if (statusSuccess[key] != "success") iconStatus = `fa fa-check-circle`
              htmlSwal += `
                <tr>
                  <td>${key}</td>
                  <td>${uploadDrawingLists[key]['product_name']}</td>
                  <td>${jobNumber}-${padZero(key, 2)}</td>
                  <td><img src="${uploadDrawingLists[key]['drawing_base_64']}" style="width: 150px; height: 150px;"></td>
                  <td><button class="button-set"><i class="${iconStatus}"></i> ${firstUppercase(statusSuccess[key])}</button></td>
                </tr>
              `
            }

            htmlSwal += `
                </tbody>
              </table>
            `

            Swal.fire({
              title: "Adding New Order",
              width: 1000,
              html: htmlSwal,
              icon: 'info',
            })
            setSales()

          } else {
            Swal.fire(
              'Hold on!',
              'Job number already taken, please wait until job number are generated.',
              'info',
            )
          }
        }, complete: function () {
          closeLoader()
        }
      })
    }
    else if (result.dismiss === Swal.DismissReason.cancel) {
      Swal.fire({
        title: '<strong>Cancelled!</strong>',
        icon: 'info',
        html: `Cancel to ${act} this new order! <br><br>` + infoSwal
      })
    }
  })
}

async function uploadDrawing(poNo, idQuo) {
  try {
    const data = await loadData('loadOrderDetail', { po_no: poNo, quo_id: idQuo });
    console.log('Data:', data);

    const dataDetail = data.data;
    const dataCount = Object.keys(dataDetail).length;

    modalAddSales.classList.add('uploaded');
    let generateDrawId = [];

    for (let i = 0; i < dataCount; i++) {
      index = i + 1
      const detail = dataDetail[index]; 

      if (!detail) {
        console.warn(`No detail found for index ${i}`);
        continue;
      }

      const drawingCount = document.querySelectorAll('.drawing-list-box').length + 1;

      const drawingListContainer = document.querySelector('#drawing-lists');
      const drawingPreviewContainer = document.querySelector('#drawing-preview');

      if (drawingListContainer && drawingPreviewContainer) {
        drawingListContainer.innerHTML += `<button onclick="viewUploadedDrawing(this)" data-drawing="${drawingCount}" product-drawing="${detail.product_name}" job-no="${detail.job_number}" class="button-set drawing-list-box"><i class="fa fa-image"></i> ${detail.product_name}</button>`;
        drawingPreviewContainer.innerHTML += `<img style="display:none" product-drawing="${detail.product_name}" data-drawing="${drawingCount}" job-no="${detail.job_number}" src="" alt="">`;
      }

      const drawingId = detail.job_number + '-' + padZero(drawingCount, 2);
      generateDrawId.push({
        drawing_id: drawingId,
        product_name: detail.product_name,
        quo_id: idQuo
      });


      console.log(`Generated Drawing ID: ${drawingId} for product: ${detail.product_name}`);
    }

    console.log('Generated Draw IDs:', generateDrawId);
    sendGenerateDrawIdToServer(generateDrawId);
  } catch (error) {
    console.error('Error loading order details:', error);
  }
}

function sendGenerateDrawIdToServer(generateDrawId) {
  if (generateDrawId.length === 0) {
    console.warn("No data to send to server");
    return;
  }

  console.log("Sending data to server:", JSON.stringify(generateDrawId, null, 2)); // Log the data being sent

  $.ajax({
    url: '/genDrawId',
    type: 'POST',
    dataType: 'json',
    contentType: 'application/json',
    data: JSON.stringify(generateDrawId),
    success: function(response) {
      console.log("Server response:", response);
    },
    error: function(xhr, status, error) {
      console.error('Error:', error);
    }
  });
}


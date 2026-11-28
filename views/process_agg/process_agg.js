// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

// SET SALES REPORT TABLE --ir
tableSalesReport = document.querySelector('#sales-report-table')
tableSalesReportHead = tableSalesReport.querySelector('thead')
tableSalesReportBody = tableSalesReport.querySelector('tbody')

// ADD CONTENT MODAL --ir
modals = ["#modal-filter-process"]
fillModalContent(modals)
modalFilterProcess = document.querySelector(modals[0])
filterProcessSection = modalFilterProcess.querySelector('#filter-process-lists')
filterProcessSectionNoData = modalFilterProcess.querySelector('#filter-process-lists-no-data')
document.querySelector('#set-filter-process').onclick = function() { openModal(modals[0]) }
document.querySelector('#set-sales-report').onclick = function() { 
  if (filterProcessArr.length < 1) {
    Swal.fire(
      'Hold on!',
      'Select at least 1 process to filter',
      'info',
    );
    return;
  } 
  
  console.log(filterProcessArr.join(','));

  // LOAD PROCESS LISTS --ir
  processListsAdd = {};
  loadData('loadProcess', { process_lists: filterProcessArr.join(',') }).done(function (newData) {
    datasProcess = newData.data;
    for (const process in datasProcess) { 
      processListsAdd[parseInt(process)] = datasProcess[process]; 
    }
    setReportDetail();
    closeModal()
  }).always(function() {
    closeModal()
  });
};

processListsOrder = {};
filterProcessArr = [];
loadData('loadProcess').done(function (newData) {
  processLists = newData.data;
  filterProcessSection.innerHTML = '';
  for (const process in processLists) { 
    processListsOrder[parseInt(process)] = processLists[process]; 
  }
  for (const process in processListsOrder) {
    filterProcessSection.innerHTML += `<button style="width: 51rem;" class="button-set process-filter-box" value="${padZero(process, 2)}"><b>(${padZero(process, 2)})</b> <span>${processListsOrder[process].process_alias}</span></button>`;
  }

  // HANDLER TO SELECT FILTER PROCESS --ir
  document.querySelectorAll('.process-filter-box').forEach(element => {
    element.onclick = function () {
      this.classList.toggle('active');
      if (this.classList.contains('active')) {
        filterProcessArr.push(`'${this.value}'`);
      } else {
        if (filterProcessArr.indexOf(`'${this.value}'`) > -1) {
          filterProcessArr.splice(filterProcessArr.indexOf(`'${this.value}'`), 1);
        }
      }
      countFilter = filterProcessArr.length;
      const filterProcessInfo = modalFilterProcess.querySelector('#filter-process-info span');
      const filterProcessButton = modalFilterProcess.querySelector('#filter-process-button');
      const setFilterProcess = document.querySelector('#set-filter-process');
      
      if (countFilter > 0) {
        if (filterProcessInfo) filterProcessInfo.innerHTML = `<b>${countFilter}</b> process are filtered`;
        if (filterProcessButton) filterProcessButton.innerHTML = `Filter <b>(${countFilter})</b>`;
        if (setFilterProcess) setFilterProcess.innerHTML = `<i class="fas fa-cogs"></i> Filter Process <b>(${countFilter})</b>`;
      } else {
        if (filterProcessInfo) filterProcessInfo.innerHTML = 'Select at least 1 process to filter';
        if (filterProcessButton) filterProcessButton.innerHTML = 'Filter';
        if (setFilterProcess) setFilterProcess.innerHTML = `<i class="fas fa-cogs"></i> Filter Process`;
      }
    };
  });

  // SELECT UNSELECT ALL PROCESS FILTER --ie
  document.querySelectorAll('.process-filter-act').forEach(element => {
    element.onclick = function () {
      document.querySelectorAll('.process-filter-box').forEach(box => { 
        box.classList.remove('active'); 
      });
      filterProcessArr = [];
      if (element.value == "select-all") {
        document.querySelectorAll('.process-filter-box').forEach(box => { 
          box.classList.add('active'); 
          filterProcessArr.push(`'${box.value}'`);
        });
      }
      countFilter = filterProcessArr.length;
      const filterProcessInfo = modalFilterProcess.querySelector('#filter-process-info span');
      const filterProcessButton = modalFilterProcess.querySelector('#filter-process-button');
      const setFilterProcess = document.querySelector('#set-filter-process');
      
      if (countFilter > 0) {
        if (filterProcessInfo) filterProcessInfo.innerHTML = `<b>${countFilter}</b> process are filtered`;
        if (filterProcessButton) filterProcessButton.innerHTML = `Filter <b>(${countFilter})</b>`;
        if (setFilterProcess) setFilterProcess.innerHTML = `<i class="fas fa-cogs"></i> Filter Process <b>(${countFilter})</b>`;
      } else {
        if (filterProcessInfo) filterProcessInfo.innerHTML = 'Select at least 1 process to filter';
        if (filterProcessButton) filterProcessButton.innerHTML = 'Filter';
        if (setFilterProcess) setFilterProcess.innerHTML = `<i class="fas fa-cogs"></i> Filter Process`;
      }
    };
  });
});

// HANDLER TO SET FILTER PROCESS --ir
modalFilterProcess.querySelector('#filter-process-button').onclick = function() {
  if (filterProcessArr.length < 1) {
    Swal.fire(
      'Hold on!',
      'Select at least 1 process to filter',
      'info',
    );
  } else {
    closeModal();
  } 
};

// HANDLER TO SEARCH KNOWLEDGE --ir
document.querySelector('#search-process-field').onkeyup = function (e) {
  searchProcess(this.value, filterProcessSection, filterProcessSectionNoData, 'process-filter-box', 'flex', 'flex', 'grid');
};


// FILTER BY STATUS ORDER --ir
document.querySelector('#set-sales-report').onclick = function() { 
  if(filterProcessArr.length < 1){
    Swal.fire(
      'Hold on!',
      'Select at least 1 process to filter',
      'info',
    )
    return
  } 
  
  console.log(filterProcessArr.join(','))

  // LOAD PROCESS LISTS --ir
  processListsAdd = {}
  loadData('loadProcess', {process_lists : filterProcessArr.join(',')}).done(function (newData) {
    datasProcess = newData.data
    for (const process in datasProcess) { processListsAdd[parseInt(process)] = datasProcess[process] }
    setReportDetail() 
  })
}

salesReportPeriodEl = document.querySelector('#sales-report-period')
salesReportPeriodEl.value = returnSelectedDateConvert(new Date(), 'ym')
// document.querySelector('#set-sales-report').click()

function setReportDetail() {
  selectedPeriod = salesReportPeriodEl.value;
  if (parseInt(selectedPeriod.split("-")[1]) > 3) {
      periodAdjust = `${parseInt(selectedPeriod.split("-")[0]) + 1}-${selectedPeriod.split("-")[1]}`;
  } else {
      periodAdjust = selectedPeriod;
  }
  totDaysPeriod = new Date(selectedPeriod.split("-")[0], selectedPeriod.split("-")[1], 0).getDate();
  selectedPeriodStart = `${selectedPeriod}-01`;
  selectedPeriodEnd = `${selectedPeriod}-${totDaysPeriod}`;
  yearStart = parseInt(periodAdjust.split("-")[0]) - 1;
  periodFiscalStart = new Date(`${yearStart}-04-01`);
  totDaysFiscalEnd = new Date(parseInt(periodAdjust.split("-")[0]), 3, 0).getDate();
  periodFiscalEnd = new Date(`${periodAdjust.split("-")[0]}-03-${totDaysFiscalEnd}`);
  periodFiscalStart = returnSelectedDateConvert(periodFiscalStart, 'ymd');
  periodFiscalEnd = returnSelectedDateConvert(periodFiscalEnd, 'ymd');
  loadData('loadProcessAggregations', {period: selectedPeriod, startPeriod: periodFiscalStart, endPeriod: periodFiscalEnd}).then(function(newData) {
    processAggregation = newData.data;
    console.log("processAggregation", processAggregation);
  }).then(() => {
    tableSalesReportHead.innerHTML = ``;
    tableSalesReportBody.innerHTML = ``;
    tableSalesReportHead.innerHTML += `
      <tr>
        <th class="head-priod" colspan="15">Hasil Penjualan ${selectedPeriod.split("-")[0]}-${parseInt(selectedPeriod.split("-")[0]) + 1}</th>
      </tr>
      <tr>
        <th class="title" data-col="title-key">Code</th>
        <th class="title" data-col="title">Process</th>
        <th class="head-category">Kategori Agregasi</th>
      </tr>
    `;

    periodFiscal = new Date(`${yearStart}-04-01`);
    for (let i = 0; i < 12; i++) {
      periodCol = returnSelectedDateConvert(periodFiscal, 'ym');
      tableSalesReportHead.querySelector('tr:last-child').innerHTML += `<th class="col-date" data-month="${periodCol}">${padZero(parseInt(periodCol.split("-")[1]), 2)}-${periodCol.split("-")[0]}</th>`;
      periodFiscal.setMonth(periodFiscal.getMonth() + 1);
    }

    for (const key in processListsAdd) {
      processId = processListsAdd[key].process_id;
      tableSalesReportBody.innerHTML += `
        <tr class="title-row-country">
          <td data-process="${processId}" data-col="title-key" rowspan="3">(${processId})</td>
          <td data-col="title" rowspan="3">${processListsAdd[key].process_alias}</td>
        </tr>
        <tr data-process="${processId}" class="row-col-value total-drawing-row"><td class="total-order-category drawing">Drawing</td></tr>
        <tr data-process="${processId}" class="row-col-value total-qty-row"><td class="total-order-category qty">QTTY</td></tr>
      `;

      let noRow = 1;
      let classRow = 'even';
      tableSalesReportBody.querySelectorAll('.row-col-value').forEach(row => {
        classRow = isEven(noRow) ? 'even' : 'odd';
        row.classList.add(classRow);
        noRow++;
      });

      setColDateSalesReport(processId);
    }
    function setColDateSalesReport(country) {
      periodFiscal = new Date(`${yearStart}-04-01`);
      for (let i = 0; i < 12; i++) {
        periodCol = returnSelectedDateConvert(periodFiscal, 'ym');
        for (const row of ['drawing', 'qty']) {
          const defaultValueCol = 0;
          tableSalesReportBody.querySelector(`tr.total-${row}-row[data-process="${country}"]`).innerHTML += `<td class="col-value" data-col="${row}" data-month="${periodCol}">${defaultValueCol}</td>`;
        }
        periodFiscal.setMonth(periodFiscal.getMonth() + 1);
      }
    }
  }).then(() => {
    for (const key in processAggregation) {
      periodCol = processAggregation[key]['period_date'];
      const contryRow = processAggregation[key]['process_id'];
      for (const keyValue in processAggregation[key]) {
        if (keyValue === 'period_date' || keyValue === 'process_id' || keyValue === 'no') continue;
        const valueCol = processAggregation[key][keyValue];
        const targetElement = tableSalesReportBody.querySelector(`tr.total-${keyValue}-row[data-process="${contryRow}"] td[data-month="${periodCol}"]`);

        if (targetElement) {
          targetElement.setAttribute('data-value', valueCol);
          targetElement.innerHTML = `${valueCol}`;
          targetElement.classList.add('filled');
        } else {
          console.error(`Element not found for: periodCol=${periodCol}, contryRow=${contryRow}, keyValue=${keyValue}`);
        }
      }
    }
  }).then(() => {
    closeLoader();
  });
}

function ExcelReportSales(tableName) {

  // GET CONTENT TABLE
  var tableContent = $("#" + tableName).clone();
  var wrapTablePrint = $('#wrap-tabel-print table');
  tableTbody = wrapTablePrint.find('tbody')
  tableThead = wrapTablePrint.find('thead')

  wrapTablePrint.find('thead').html(tableContent.find('thead').html());
  wrapTablePrint.find('tbody').html(tableContent.find('tbody').html());

  $.each(tableTbody.find('.title-row-country'), function () {
    processVal = $(this).find('td[data-col="title-key"]').attr('data-process')
    processName = $(this).find('td[data-col="title"]').text()
    tableTbody.find('.total-drawing-row[data-process="' + processVal + '"]').prepend(`<td style="text-align:center;"  rowspan="2">${processVal}</td> <td rowspan="2">${processName}</td>`)
    $(this).remove()
  })

  // SET HEADE DETAIL
  tableThead.prepend('<tr><td class="no-border"></td></tr>')
  tableThead.prepend('<tr><td class="no-border title-head-tb" colspan="10"> Sales Report ' + tableContent.find('.head-priod').text() + '</td></tr>')

  $.each($('.sales-country-box'), function () {
    $('.sales-box-1').append('<th colspan="2">' + $(this).find('label').text() + '<span style="color: #ebf1fa;">.</span></th>')
    $('.sales-box-2').append('<th colspan="2">' + $(this).find('span').text() + '<span style="color: #ebf1fa;">.</span></th>')
  })
  $.each($('.sales-report-box'), function (index) {
    if (index == 0 || index == 1) {
      $('.sales-header-1').append('<th class="label-head" colspan="3">' + $(this).find('label').text() + '</th> <td class="val-head" colspan="3"><span>' + $(this).find('span').text() + '<span style="color: #ebf1fa;">.</span></span></td>')
    } else {
      $('.sales-header-2').append('<th class="label-head" colspan="3">' + $(this).find('label').text() + '</th> <td class="val-head" colspan="3"><span>' + $(this).find('span').text() + '<span style="color: #ebf1fa;">.</span></span></td>')
    }
  })
  $.each(tableThead.find('.col-date'), function () {
    $(this).html(`<span>${$(this).text()}</span><span style="color:#252525;">.</span>`)
  })

  // SET VALUE TBODY
  $.each(tableTbody.find('.col-value'), function () {
    $(this).html(`<span>${$(this).text()}</span><span style="color: white;">.</span>`)
  })

  // ADD STYLE CONTENT TABLE
  tableTbody.find('td').css({
    "vertical-align": "middle",
    "font-size": "16px",
  })
  tableThead.find('.head-priod').css({
    "color": "white",
    "background": "#0c0c0c",
  })
  tableThead.find('.col-date, .head-category, .title').css({
    "color": "white",
    "background": "#252525",
  })
  tableThead.find('.col-date, .head-category').css({
    "width": "100px",
  })
  tableThead.find('.title').css({
    "width": "150px",
  })
  tableThead.find('.title[data-col="title-key"]').css({
    "width": "70px",
  })
  tableThead.find('.sales-box-1 th, .label-head').css({
    "color": "white",
    "background": "#3464ad",
  })
  tableTbody.find('.col-value').css({
    "text-align": "center",
  })
  tableTbody.find('.even td').css({
    "background": "#ced4d9",
  })
  tableThead.find('.sales-box-2 th, .val-head').css({
    "background": "#ebf1fa",
  })
  tableThead.find('.title-head-tb').css({
    "font-size": "25px",
    "font-weight": "bold",
  })
  wrapTablePrint.find('.no-border').css('border', '0')
  tableTbody.find('td[rowspan="4"]').attr('rowspan', '3')

  //  EXPORT EXCEL FUNCTION
  exportToExcel(wrapTablePrint.attr('id'), 'Process Aggregation ' + tableContent.find('.head-priod').text())
}
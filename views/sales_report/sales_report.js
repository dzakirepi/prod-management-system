clearAllIntevalFunction()

// ADD CONTENT MODAL --ir
modals = ["#modal-customer-sales-report"]
fillModalContent(modals)
modalCustSalesReport = document.querySelector(modals[0])

// SET SALES REPORT TABLE --ir
salesReportCountries = document.querySelector('#sales-report-countries')
tableSalesReport = document.querySelector('#sales-report-table')
tableSalesReportHead = tableSalesReport.querySelector('thead')
tableSalesReportBody = tableSalesReport.querySelector('tbody')
tableCustSalesReport = document.querySelector('#cust-sales-report-table')
tableCustSalesReportHead = tableCustSalesReport.querySelector('thead')
tableCustSalesReportBody = tableCustSalesReport.querySelector('tbody')

// FILTER BY STATUS ORDER --ir
document.querySelector('#set-sales-report').onclick = function() { setReportSales() }
salesReportPeriodEl = document.querySelector('#sales-report-period')
salesReportPeriodEl.value = returnSelectedDateConvert(new Date(), 'ym')
document.querySelector('#set-sales-report').click()

function setReportSales(country) {
  selectedPeriod = salesReportPeriodEl.value
  periodAdjust = salesReportPeriodEl.value
  if(parseInt(selectedPeriod.split("-")[1]) > 3){
    periodAdjust = `${(parseInt(periodAdjust.split("-")[0]) + 1)}-${periodAdjust.split("-")[1]}`
  }
  
  totDaysPeriod = new Date(selectedPeriod.split("-")[0], selectedPeriod.split("-")[1], 0).getDate()
  selectedPeriodStart = `${selectedPeriod}-01`
  selectedPeriodEnd = `${selectedPeriod}-${totDaysPeriod}`
  yearStart = parseInt(periodAdjust.split("-")[0]) - 1
  periodFiscal = new Date(`${yearStart}-04-01`) 

  periodFiscalStart = new Date(`${yearStart}-04-01`) 
  totDaysFiscalEnd = new Date(parseInt(periodAdjust.split("-")[0]), 03, 0).getDate();
  periodFiscalEnd = new Date(`${periodAdjust.split("-")[0]}-03-${totDaysFiscalEnd}`) 
  periodFiscalStart = returnSelectedDateConvert(periodFiscalStart, 'ymd')
  periodFiscalEnd = returnSelectedDateConvert(periodFiscalEnd, 'ymd')
  url = `loadSalesReportOverview`
  if(country) url = `loadCustReportOverview`

  loadData(url, {period : selectedPeriod, periodFiscalStart : periodFiscalStart, periodFiscalEnd : periodFiscalEnd, startPeriod : selectedPeriodStart, endPeriod : selectedPeriodEnd, country : country}).then(function(newData) {
    salesOverview = newData.data
    console.log("salesOverview", salesOverview)
    if(!country) openLoader()
  }).then(() => {
    selectedTableSalesHead = tableSalesReportHead
    selectedTableSalesBody = tableSalesReportBody
    if(country){
      selectedTableSalesHead = tableCustSalesReportHead
      selectedTableSalesBody = tableCustSalesReportBody
    }
    
    colName = `Country`
    if(country) colName = `Customer`
    
    selectedTableSalesHead.innerHTML = ``
    selectedTableSalesBody.innerHTML = ``
    selectedTableSalesHead.innerHTML += `
      <tr>
        <th class="head-priod" colspan="15">Hasil Penjualan April ${yearStart} - March ${periodAdjust.split("-")[0]}</th>
      </tr>
      <tr>
        <th class="title" data-col="title-key">Code</th>
        <th class="title" data-col="title">${colName}</th>
        <th class="head-category">Kategori Agregasi</th>
      </tr>
    `

    document.querySelector('#total-period-sales label').innerHTML = `Sales April ${yearStart} - March ${periodAdjust.split("-")[0]}`    
    document.querySelector('#leftover-accumulative-sales label').innerHTML = `Sisa Sales April ${yearStart} - March ${periodAdjust.split("-")[0]}`    
  
    for (let i = 1; i <= 12; i++) {
      // dateNow = new Date(periodAdjust + "-" + padZero(date, 2))
      periodCol = returnSelectedDateConvert(periodFiscal, 'ym')
      selectedTableSalesHead.querySelector('tr:last-child').innerHTML += `<th class="col-date" data-month="${periodCol}">${padZero(parseInt(periodCol.split("-")[1]), 2)}-${periodCol.split("-")[0]}</th>`
      periodFiscal.setMonth(periodFiscal.getMonth() + 1)
    }

    console.log("country", country)
    if(!country){
      // SET ALL COUNTRY BOXES FOR SET EACH VALUES --ir
      selectedTableSalesBody.innerHTML += `
        <tr class="title-row-country overview"><td colspan="2" data-country="all" data-col="title" rowspan="4">Total</td></tr>
        <tr data-country="overview" class="row-col-value total-order-row"><td class="total-order-category order">Sales</td></tr>
        <tr data-country="overview" class="row-col-value total-drawing-row"><td class="total-order-category drawing">Drawing</td></tr>
        <tr data-country="overview" class="row-col-value total-qty-row"><td class="total-order-category qty">QTTY</td></tr>
      `
      setColDateSalesReport('overview', 'country')
      salesReportCountries.innerHTML = ''

      console.log("countryLists", countryLists)
      for (const key in countryLists) {
        salesReportCountries.innerHTML += `
          <div class="sales-country-box" data-country="${key}">
            <label for="">${countryLists[key].country_name} (${key})</label>
            <span>0</span>
          </div>
        `
        selectedTableSalesBody.innerHTML += `
          <tr class="title-row-country">
            <td onclick="setReportSales('${key}')" data-country="${key}" data-col="title-key" rowspan="4">(${key})</td>
            <td onclick="setReportSales('${key}')" data-country="${key}" data-col="title" rowspan="4">${countryLists[key].country_name}</td>
          </tr>
          <tr data-country="${key}" class="row-col-value total-order-row"><td class="total-order-category order">Sales</td></tr>
          <tr data-country="${key}" class="row-col-value total-drawing-row"><td class="total-order-category drawing">Drawing</td></tr>
          <tr data-country="${key}" class="row-col-value total-qty-row"><td class="total-order-category qty">QTTY</td></tr>
        `
        setColDateSalesReport(key, 'country')
      }
    }else{
      for (const key in salesOverview) {
        selectedTableSalesBody.innerHTML += `
          <tr class="title-row-country">
            <td onclick="setReportSales('${key}')" data-customer="${key}" data-col="title-key" rowspan="4">(${key})</td>
            <td onclick="setReportSales('${key}')" data-customer="${key}" data-col="title" rowspan="4">${salesOverview[key].customer_name}</td>
          </tr>
          <tr data-customer="${key}" class="row-col-value total-order-row"><td class="total-order-category">Sales</td></tr>
          <tr data-customer="${key}" class="row-col-value total-drawing-row"><td class="total-order-category">Drawing</td></tr>
          <tr data-customer="${key}" class="row-col-value total-qty-row"><td class="total-order-category">QTTY</td></tr>
        `
        setColDateSalesReport(key, 'customer')
      }
    }
  
    // SET COLUMN DATA ON TABLE --ir
    function setColDateSalesReport(valueCol, col) {
      yearStart = parseInt(periodAdjust.split("-")[0]) - 1
      periodFiscal = new Date(`${yearStart}-04-01`) 
      for (let i = 1; i <= 12; i++) {
        periodCol = returnSelectedDateConvert(periodFiscal, 'ym')
        for (const row of ['order', 'drawing', 'qty']) {
          defaultValueCol = 0
          if(row == "order") defaultValueCol = thousandFormat(defaultValueCol)
          selectedTableSalesBody.querySelector(`tr.total-${row}-row[data-${col}="${valueCol}"]`).innerHTML += `<td class="col-value" data-col="${row}" data-month="${periodCol}">${defaultValueCol}</td>`
        }
        periodFiscal.setMonth(periodFiscal.getMonth() + 1)
      }
    }
  }).then(() => {
    if(!country){
      for (const box of ['total-month-sales', 'leftover-month-sales', 'total-period-sales', 'leftover-accumulative-sales']) {
        valueAmount = thousandFormat(salesOverview[1][`${box.replaceAll("-", "_")}`])
        document.querySelector(`#${box} span`).innerHTML = `${valueAmount}`
      }
      
      for (const key in countryLists) {
        valueAmount = thousandFormat(salesOverview[1][key])
        document.querySelector(`.sales-country-box[data-country="${key}"] span`).innerHTML = valueAmount 
      }
    }
    
  }).then(() => {
    if(country){
      if(Object.keys(salesOverview).length < 1){
        console.log('There are no sales on this country.')
        return
      }
      openModal(modals[0])
    } 

    // SET EVEN AND ODD ROW --ir
    noRow = 1
    classRow = 'even'
    selectedTableSalesBody.querySelectorAll('.row-col-value').forEach(row => {
      if(isEven(noRow)) classRow = 'even'
      if (isOdd(noRow)) classRow = 'odd'
      row.classList.add(classRow)
      noRow++
    })
    
    setReportDetail(country)
  })
}

function setReportDetail(country) {
  loadData('loadSalesReportDetail', {period : selectedPeriod, startPeriod : periodFiscalStart, endPeriod : periodFiscalEnd, country: country}).then(function(newData) {
    salesDetail = newData.data
    console.log("salesDetail", salesDetail)
  }).then(() => {
    colKey = `country`
    if(country) colKey = `customer`
    for (const key in salesDetail) {
      periodCol = salesDetail[key]['period_date']
      contryRow = salesDetail[key]['country_code']
      for(const keyValue in salesDetail[key]) {
        if(contryRow == "-") continue
        if(keyValue == 'period_date' || keyValue == 'country_code' || keyValue == 'no') continue
        valueCol = salesDetail[key][keyValue]
        selectedTableSalesBody.querySelector(`tr.total-${keyValue}-row[data-${colKey}="${contryRow}"] td[data-month="${periodCol}"]`).setAttribute('data-value', valueCol)
        if(keyValue == 'order') valueCol = thousandFormat(valueCol)
        selectedTableSalesBody.querySelector(`tr.total-${keyValue}-row[data-${colKey}="${contryRow}"] td[data-month="${periodCol}"]`).innerHTML = `${valueCol}`
        selectedTableSalesBody.querySelector(`tr.total-${keyValue}-row[data-${colKey}="${contryRow}"] td[data-month="${periodCol}"]`).classList.add('filled')
      }
    }
  }).then(() => {
    colsOverview = selectedTableSalesBody.querySelectorAll(`tr[data-${colKey}="overview"] td.col-value[data-col="order"]`)
    for (let index = 0; index < colsOverview.length; index++) {
      colOverview = selectedTableSalesBody.querySelector(`tr[data-${colKey}="overview"] td.col-value[data-col="order"]:nth-child(${index})`)
      dataMonth = colsOverview[index].getAttribute('data-month')
      console.log("colOverview", dataMonth)
      sumSalesReport = {
        'order' : 0,
        'drawing' : 0, 
        'qty' : 0,
      }
      for (const row of ['order', 'drawing', 'qty']) {
        colsOverviewCountry = selectedTableSalesBody.querySelectorAll(`tr:not([data-${colKey}="overview"]) td.col-value[data-month="${dataMonth}"][data-col="${row}"]`)
        for (let index2 = 0; index2 < colsOverviewCountry.length; index2++) {
          if(colsOverviewCountry[index2].getAttribute('data-value')){
            if(row == "order") sumSalesReport[row] += parseFloat(colsOverviewCountry[index2].getAttribute('data-value'))
            else sumSalesReport[row] += parseInt(colsOverviewCountry[index2].getAttribute('data-value'))
          }
        }
      }
      console.log(dataMonth, sumSalesReport)
      for (const keyCol in sumSalesReport) {
        selectedTableSalesBody.querySelector(`tr[data-${colKey}="overview"] td.col-value[data-col="${keyCol}"][data-month="${dataMonth}"]`).setAttribute('data-value', sumSalesReport[keyCol])
        valueCol = sumSalesReport[keyCol]
        if(keyCol == "order") valueCol = thousandFormat(valueCol)
        selectedTableSalesBody.querySelector(`tr[data-${colKey}="overview"] td.col-value[data-col="${keyCol}"][data-month="${dataMonth}"]`).innerHTML = `${valueCol}`
      }

    }
    closeLoader()
  })
}


function ExcelReportSales(el, tableName) {

  // GET CONTENT TABLE
  var tableContent = $("#" + tableName).clone();
  var wrapTablePrint = $('#wrap-tabel-print table');
  tableTbody = wrapTablePrint.find('tbody')
  tableThead = wrapTablePrint.find('thead')
  printType = $(el).attr('value')

  wrapTablePrint.find('thead, tbody').empty()
  wrapTablePrint.find('thead').html(tableContent.find('thead').html());
  wrapTablePrint.find('tbody').html(tableContent.find('tbody').html());

  console.log($(el).attr('value'))

  if (printType == 'sales-all'){
    tableTbody.find('.total-order-row[data-country="overview"]').prepend('<td rowspan="3" colspan="2" style="text-align:center;">' + $('#sales-report-table').find('.title-row-country.overview td').text() + '</td>')
    tableTbody.find('.title-row-country.overview').remove()
    $.each(tableTbody.find('.title-row-country').not('.title-row-country.overview'), function () {
      countryCode = $(this).find('td[data-col="title-key"]').attr('data-country')
      tableTbody.find('.total-order-row[data-country="' + countryCode + '"]').prepend('<td rowspan="3" class="title-col" style="text-align:center;">' + $(this).find('td[data-col="title-key"]').text() + '</td> <td class="title-col"  rowspan="3">' + $(this).find('td[data-col="title"]').text() + '</td>')
      $(this).remove()
    })
  
    // SET HEADE DETAIL
    tableThead.prepend('<tr><td class="no-border"></td></tr>')
    tableThead.prepend('<tr class="sales-box-1"></tr> <tr class="sales-box-2"></tr>')
    tableThead.prepend('<tr><td class="no-border"></td></tr>')
    tableThead.prepend('<tr class="sales-header-1"></tr> <tr class="sales-header-2"></tr>')
    tableThead.prepend('<tr><td class="no-border"></td></tr>')
    tableThead.prepend('<tr><td class="no-border title-head-tb" colspan="7"> Sales Report ' + tableContent.find('.head-priod').text() + '</td></tr>')
  
    $.each($('.sales-country-box'), function () {
      $('.sales-box-1').append('<th colspan="2">'+$(this).find('label').text()+'<span style="color: #ebf1fa;">.</span></th>')
      $('.sales-box-2').append('<th colspan="2">'+$(this).find('span').text()+ '<span style="color: #ebf1fa;">.</span></th>')
    })
    $.each($('.sales-report-box'), function (index) {
      if (index == 0 || index == 1) {
        $('.sales-header-1').append('<th class="label-head" colspan="3">' + $(this).find('label').text() + '</th> <td class="val-head" colspan="3"><span>'+ $(this).find('span').text()+'<span style="color: #ebf1fa;">.</span></span></td>')
      } else {
        $('.sales-header-2').append('<th class="label-head" colspan="3">' + $(this).find('label').text() + '</th> <td class="val-head" colspan="3"><span>'+ $(this).find('span').text()+'<span style="color: #ebf1fa;">.</span></span></td>')
      }
    })
    
  }
  
  if (printType == 'sales-detail'){
    $.each(tableTbody.find('.title-row-country').not('.title-row-country.overview'), function () {
      countryCode = $(this).find('td[data-col="title-key"]').attr('data-customer')
      console.log('tes', $(this).find('td[data-col="title-key"]').attr('data-customer'))
      tableTbody.find('.total-order-row[data-customer="' + countryCode + '"]').prepend('<td rowspan="3" style="text-align:right;">' + $(this).find('td[data-col="title-key"]').attr('data-customer')+ '</td> <td rowspan="3">' + $(this).find('td[data-col="title"]').text() + '<span style="color:#252525;">.</span></td>')
      $(this).remove()
    })
  }

  // SET VALUE THEAD
  $.each(tableThead.find('.col-date'), function(){
    $(this).html(`<span>${$(this).text()}</span><span style="color:#252525;">.</span>`)
  })

  // SET VALUE TBODY
  $.each(tableTbody.find('.col-value'), function(){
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
    "text-align": "right",
  })
  tableThead.find('.sales-box-2 th, .val-head').css({
    "background": "#ebf1fa",
  })
  tableThead.find('.title-head-tb').css({
    "font-size": "25px",
    "font-weight": "bold",
  })
  wrapTablePrint.find('.even td').css({
    "background": "#ced4d9",
  })
  wrapTablePrint.find('.title-col').css({
    "background": "white",
  })
  wrapTablePrint.find('.no-border').css('border', '0')
  if (printType == 'sales-detail'){
    tableThead.find('.title[data-col="title"]').css({
      "width": "300px",
    })
  }
  
  //  EXPORT EXCEL FUNCTION
  if (printType == 'sales-detail'){
    textNameFile = 'Sales Report Customer ' + tableContent.find('.head-priod').text()
  }else{
    textNameFile = 'Sales Report ' + tableContent.find('.head-priod').text()
  }
    
  exportToExcel(wrapTablePrint.attr('id'), textNameFile)
}
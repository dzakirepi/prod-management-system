$(document).ready(function () {
  $("#header-modal-print-preview").on("click", function () {
    $('#modal-print-preview').removeClass('show')
  });
});

// CLEAR INTERVAL FUNCTIONS --ir
clearAllIntevalFunction()

modals = ["#modal-print-preview"]
fillModalContent(modals)
setTables = ['table-shipping']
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

// SET AREA LISTS --ir
tableShipping = document.querySelector('#table-shipping')
tableShippingHead = tableShipping.querySelector('thead')
tableShippingBody = tableShipping.querySelector('tbody')

// FILTER BY STATUS ORDER --ir
document.querySelector('#set-period-shipping').onclick = function() { setShipping() }
startPeriodEl = document.querySelector('#start-date-shipping')
endPeriodEl = document.querySelector('#end-date-shipping')
startPeriodEl.value = returnSelectedDateConvert(new Date().setDate(new Date().getDate() - 7), 'ymd')
endPeriodEl.value = returnSelectedDateConvert(new Date(), 'ymd')
document.querySelector('#set-period-shipping').click()

// FUNCTION TO SET SALES --ir
function setShipping() {
  statOrder = document.querySelectorAll('.status-opt-shipping.active').length > 0 ? document.querySelector('.status-opt-shipping.active').getAttribute('data-value') : ''
  startPeriodOrder = document.querySelector('#start-date-shipping').value
  endPeriodOrder = document.querySelector('#end-date-shipping').value
  shippingLists = ''
  loadData('loadSales', {startPeriod : startPeriodOrder, endPeriod : endPeriodOrder, delivery : 'yes' , selectQuery:'yes'}).then(function(newData) {
    shippingLists = newData.data
    countShipping = {
      completed: 0,
      delivery: 0,
    }
    noOrder = 0
  }).then(() => {
    openLoader()
    $('#table-shipping').DataTable().clear().destroy()
    document.querySelector('#table-shipping-section').style.display = 'none'
    document.querySelector('#shipping-lists-no-data').style.display = 'grid'
    noOrder = 0
  }).then(() => {
    printShippingAddContent()
    if(Object.keys(shippingLists).length > 0){
      document.querySelector('#table-shipping-section').style.display = 'grid'
      document.querySelector('#shipping-lists-no-data').style.display = 'none'
    }

    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => { 
      cb.innerHTML = `<option value="0">-- Select Drawing ID --</option>`
      for (key in shippingLists) {
        let drawingId = shippingLists[key]['drawing_id']
        cb.innerHTML += `<option value="${drawingId}">${shippingLists[key].reprocess_id }</option>`
      }
      setPluginSelect2(document.getElementById(cb.id));
    })
    
    tableShippingBody.innerHTML = ``
    newRow =``   
    for (key in shippingLists) {
      noOrder++
      statusShippingValue = shippingLists[key]['status_order']
      
      // if (statusShippingValue !== 'delivery' && statusShippingValue !== 'completed') continue
      
      jobNumber = shippingLists[key]['job_number']
      drawingId = shippingLists[key]['drawing_id']
      customerName = shippingLists[key]['customer_name']
      countShipping[statusShippingValue] += 1
      if(statOrder && statOrder != statusShippingValue) continue
  
      // NEW METHOD 2
      newRow += `<tr data-drawing2="${shippingLists[key].reprocess_id}" data-drawing="${shippingLists[key].drawing_id}" data-job-number="${shippingLists[key].job_number}">`;
  
      for (keyValue in shippingLists[key]) {
        value = shippingLists[key][keyValue]
        
        if(keyValue == "no") value = noOrder
        text = value
        
        if(keyValue == "product_type"){
          text = `${value}`
        }
        
        if(keyValue == "treatment"){
          text = `( ${value} ) ${shippingLists[key]['special_treatment']}`
        }
        
        if(keyValue.includes('date')){
          value = value.split('T')[0]
          text = value.replaceAll("-", "/")
          if(value == "0001-01-01" && keyValue == "delivery_date") text = "Not Set Yet"
        }
        
        if(keyValue == "status_order") text = `<button class="status-col-shipping ${value}" value="${value}">${firstUppercase(value)}</button>`
        if(keyValue == "qty") text = thousandFormat(value)
        if(keyValue == "price" || keyValue == "amount") text = thousandFormat(value)
  
        // NEW METHOD
        if(keyValue == "view") value = '' 
        newRow += '<td class="col-' + keyValue + '" data-' + keyValue + '="' + value + '">'+ text +'</td>'
      }  
      //  NEW METHOD --ir
      newRow += `</tr>`
    }
    //NEW METHOD
    tableShippingBody.innerHTML += newRow
    document.querySelectorAll('.status-col-shipping[value="open"]').forEach(function(button) {
      button.closest('tr').style.display = 'none';
    });
  }).then(() => {
    closeLoader()
    hideColumns(tableShipping, [
      'id', 
      'customer_id', 
      'drawing_image', 
      'special_treatment', 
      'product_type_name', 
      'view', 
      'reprocess_no', 
      'reprocess_remark', 
      'reprocess',
      'job_number',
      'drawing_id',
      'new_job_number',
      'customer_name',
      'po_no',
      'price',
      'amount',
      'type',
      'product_size',
      'material',
      'spec',
      'drawing_count',
      'order_date',
      'treatment',
      'product_type',
      'due_date',
    ])
    disabledDownload = false
    if(!checkPrivileged('print', 'shipping', true)) disabledDownload = true 
    setBasicDataTablePlugin($('#table-shipping'), true, 100, disabledDownload)
    for (const statusShipping in countShipping) {
      textStatusBox = `${firstUppercase(statusShipping)}`
      if(statusShipping == "delivery") textStatusBox = `Ready For ${firstUppercase(statusShipping)}`
      document.querySelector(`.status-opt-shipping[data-value="${statusShipping}"]`).innerHTML = `${textStatusBox} : <b>${countShipping[statusShipping]}</b>` 
    }

    document.querySelectorAll('.opt-drawing-id-print').forEach(cb => {
      setPluginSelect2($(`#${$(this).attr('id')}`))
    })
  })
}

// BUTTON ACT FOR COMPLETED OR SET DELIVERY DATE --ir
document.querySelectorAll('.shipping-delivery-act').forEach(button => {
  button.onclick = function() {
    selectedRow = tableShipping.querySelectorAll('tr.selected')
    if(selectedRow.length < 1) {
      console.log('Please select product order first !')
      return
    }
    selectedRow = tableShipping.querySelector('tr.selected')
    deliveryDate = selectedRow.querySelector('.col-delivery_date').getAttribute('data-delivery_date')
    statusRow = selectedRow.querySelector('.status-col-shipping').value
    selectedAct = this.value
  
    if(selectedAct == "completed" && deliveryDate == "0001-01-01"){
      console.log('Delivery date on selected product order are not set yet!')
      return
    }
    
    if(statusRow == "completed"){
      console.log('Selected product order are completed!')
      return
    }
  
    updateProduct('update', true, selectedAct)
  }
})

// FUNCTION TO UPDATE PRODUCT ON SELECTED ORDER --ir
function updateProduct(act, proceed, statusProceed) {
  if(!checkPrivileged('update', 'shipping')) return false
  selectedRow = tableShipping.querySelector('tr.selected')
  deliveryDate = document.querySelector('#delivery-shipping-date').value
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
    console.log('Please select delivery date first !')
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
  if (statusProceed == "completed") textSwal = `set completed on`
  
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
    },
    success: function (data) {
      if (data == "success") {
        console.log('Successfully ` + textSwal + ` selected product order!')
  
        // UPDATE STATUS ORDER AND DELIVERY DATE --ir
        if (proceed) {
          selectedRow.querySelector(`.col-status_order`).setAttribute(`data-status_order`, statusProceed)
          selectedRow.querySelector(`.status-col-shipping`).value = statusProceed
          selectedRow.querySelector(`.status-col-shipping`).innerHTML = firstUppercase(statusProceed)
          selectedRow.querySelector(`.status-col-shipping`).classList.remove('delivery', 'completed')
          selectedRow.querySelector(`.status-col-shipping`).classList.add(statusProceed)
          if (statusProceed == "completed") {
            countShipping['delivery'] = (parseInt(countShipping['delivery']) - 1)
            countShipping[statusProceed] = (parseInt(countShipping[statusProceed]) + 1)
          } else {
            selectedRow.querySelector(`.col-delivery_date`).setAttribute(`data-delivery_date`, deliveryDate)
            selectedRow.querySelector(`.col-delivery_date`).innerHTML = returnSelectedDateConvert(deliveryDate, 'ymd').replaceAll('-', '/')
          }
  
          for (const statusOrder in countShipping) {
            document.querySelector(`.status-opt-shipping[data-value="${statusOrder}"]`).innerHTML = `${firstUppercase(statusOrder)} : <b>${countShipping[statusOrder]}</b>`
          }
        }
      } else {
        console.log('Failed to update product on selected order!')
      }
    },
    complete: function () {
      closeLoader()
    }
  })  
}

// CONTENT PRINT SHIPPING--
async function printShippingAddContent() {
  return new Promise((resolve, reject) => {
    // openLoader()
    $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-0-4-1.min.js"></script></div>')

    canvasWidth = 426*2
    canvasHeight = 639*2
    canvasHtmlWidth = canvasWidth - 4
    canvasHtmlHeight = canvasHeight - 6

    wrapPrintTemp = $('#report-print-temp')
    canvasPrint = '<section class="canvas-content report-print" style="height: ' + canvasHtmlHeight + 'px; width: ' + canvasHtmlWidth +'px; display: grid; grid-template-rows:1fr; gap:0.5rem;"></section>'
    shippingList = $('#table-shipping')
    selectShippingList = shippingList.find('tr.selected')
    jobNoValPrint = selectShippingList.find('.col-job_number').text()
    custNamePrint = selectShippingList.find('.col-customer_alias').text()
    warpLabelPrint = `
      <section class="wrap-label-shipping" style="display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(6, 1fr); margin:30px 40px; margin-bottom:30px;"> </section>
    `

    wrapPrintTemp.empty()
    wrapPrintTemp.append(canvasPrint)
    wrapPrintTemp.find('.canvas-content:last').append(warpLabelPrint)

    wrapLabelContent = wrapPrintTemp.find('.canvas-content:last .wrap-label-shipping:last')
    for (let index = 0; index < 12; index++) {
      wrapLabelContent.append(`
          <section style="border: 2px solid black; display: grid; margin: 14px; margin-top:12px; height: 173px; width: 354px;" class="box-label-print">
            <section style="" class="select-drawing-id-label">
              <div class="label-no"><label>${index + 1}</label></div>
              <div class="label-title"><label>Drawing ID : </label></div>
              <select id="drawing-id-label-print-filter-${index + 1}" class="opt-drawing-id-print"></select>
            </section>
            <section style="display:grid;" class="no-data-label">
              <label style="margin:auto; color:green;" >No Data Label Shipping</label>
            </section>
            <section style="padding: 3px; display: none;" class="wrap-data-label-print">
              <section style="height: 100%; display: grid; grid-template-rows: 1fr max-content;">
                <table style="width: 100% !important; height: 100%;">
                  <tbody>
                    <tr>
                      <td class="cust-name-shipping-print" colspan="2" style="border: 0 !important; font-weight:bold;">-</td>
                    </tr>
                    <tr>
                      <td class="job-no-print" style="border: 0 !important; width: 110px;">PO No/Job Name</td>
                      <td class="po-no-shipping-print" style="border: 0 !important;">:</td>
                    </tr>
                    <tr>
                      <td style="border: 0 !important;">Part Name</td>
                      <td class="product-name-shipping-print" style="border: 0 !important;overflow-wrap: anywhere;">:</td>
                    </tr>
                    <tr>
                      <td style="border: 0 !important;">Quantity</td>
                      <td class="qty-shipping-print" style="border: 0 !important;">: </td>
                    </tr>
                    <tr>
                      <td style="border: 0 !important;">Drawing ID</td>
                      <td class="drawing-id-print" style="border: 0 !important;">:</td>
                    </tr>
                    <tr>
                      <td style="border: 0 !important;">Delivery Date</td>
                      <td class="delivery-date-shipping-print" style="border: 0 !important;">:</td>
                    </tr>
                  </tbody>
                </table>
                <section style="display: flex; gap: 0.2rem; align-items: center; justify-content: center; border-top:1px solid black; padding-top:0.3rem;">
                  <span class="title-text">PT.CHAMPION PRECISION PARTS INDONESIA </span>
                  <div style="width: 115px; display: none;" class="wrap-barcode-box" id="barcode-box${index + 1}">
                    <svg data-order="${index + 1}" style="display: none;" class="barcode-print"></svg>
                  </div>
                </section>
              </section>
            </section>
          </section>
      `)
    }

    startPeriodOrder = $('#start-date-shipping').val()
    endPeriodOrder = $('#end-date-shipping').val()

    // ADD ID CANVAS PRINT
    $.each(wrapPrintTemp.find('.canvas-content'), function (index, val) {
      no = index + 1
      $(this).attr('id', 'page-canvas-drawing' + no + '')
    })

    // STYLE PRINT
    wrapPrintTemp.find('button, span, h2, h3, h4, td, th').css({
      "font-family": "'PT Sans', sans-serif",
      "color": "black",
      "font-size": "12px",
      "font-weight": "bold",
    });
    wrapPrintTemp.find('.title-text').css({
      "font-size": "10px",
      "font-weight": "bold",
    });

    wrapPrintTemp.find('td,th').css({
      "background": "white",
    })
    // wrapPrintTemp.find('.box-label-print').not('.box-label-print:nth-child(1), .box-label-print:nth-child(2)').css({
    //   "margin-top": "10px",
    // })
    resolve('ok')
  })
}

async function printPdfShippingPreview(el) {
  openLoader()
  if ($(el).val() == 'preview') {
    $('#modal-print-preview').attr('type', 'preview')
    $('#modal-print-preview').addClass('show')
    $('#report-print-temp').find('.box-label-print').show()
    $('.select-drawing-id-label').show()
    $('.no-data-label').show()
    $('.box-label-print').css('opacity', '1')
    $('.wrap-data-label-print').hide()
    openModal(modals[0])
    closeLoader();
  }

  if ($(el).val() == 'proceedPdf') {
    openLoader()
    $('#modal-print-preview').attr('type', 'proceedPdf')
    $('.select-drawing-id-label').hide()
    $('.no-data-label').hide()
    $('.wrap-data-label-print').show()

    new Promise(async (resolve, reject) => {
      // SET DATA LABEL PRINT
      valDrawingId = []
      valOrderLabel = []
      wrapLabelShipping = $('#report-print-temp').find('.box-label-print')
      $.each(wrapLabelShipping, function (index) {
        selectIndex = index + 1
        drawingIdLabel = $('#drawing-id-label-print-filter-' + selectIndex + ' option:selected').val()
        if (drawingIdLabel != 0) {
          shippingList = $(`#table-shipping tr[data-drawing="${drawingIdLabel}"]`)
          cunstNamePrint = shippingList.find('.col-customer_name').text()
          poNoPrint = shippingList.find('.col-po_no').text()
          productNamePrint = shippingList.find('.col-product_name').text()
          if (productNamePrint.length > 46) {
            productNamePrint = productNamePrint.substring(0, 43) + '...';
          }
          productSizePrint = shippingList.find('.col-product_size').text()
          qtyPrint = shippingList.find('.col-qty').text()
          drawingIdPrint = shippingList.find('.col-drawing_id').text()
          drawingIdPrint2 = shippingList.find('.col-reprocess_id').text()
          deliveryDatePrint = shippingList.find('.col-delivery_date').text()
          deliveryDatePrint = (deliveryDatePrint === 'Not Set Yet') ? '-' : deliveryDatePrint;
          valDrawingId.push(drawingIdLabel)
          valOrderLabel.push($(this).find('.barcode-print').attr('data-order'))

          $(this).show()
          $(this).find('.cust-name-shipping-print').text(cunstNamePrint)
          $(this).find('.po-no-shipping-print').text(': ' + poNoPrint)
          $(this).find('.product-name-shipping-print').text(':' + productNamePrint + ' (' + productSizePrint +')')
          $(this).find('.qty-shipping-print').text(': ' + qtyPrint)
          $(this).find('.drawing-id-print').text(': ' + drawingIdPrint2)
          $(this).find('.delivery-date-shipping-print').text(': ' + deliveryDatePrint)
          $(this).find('.barcode-print').attr('id', 'barcode-' + drawingIdLabel + '')
        } else {
          $(this).css('opacity', '0')
        }
      })

      // GENARATE BARCODE FUNCTION
      for (let index = 0; index < valOrderLabel.length; index++) {
        console.log("#barcode-" + valDrawingId[index] + "[data-order='" + valOrderLabel[index] + "']")
        JsBarcode("#barcode-" + valDrawingId[index] + "[data-order='" + valOrderLabel[index] + "']", "" + valDrawingId[index] + "", {
          width: 2,
          margin: 0,
          height: 50,
          fontSize: 5,
          displayValue: false
        });
      }
      console.log('valDrawingId', valDrawingId)
      console.log('valOrderLabel', valOrderLabel)

      // CONVERT SVG BARCODE SVG TO BASE64
      var svgElements = valOrderLabel
      $('.wrap-barcode-box').find('img').remove()
      for (let index = 0; index < svgElements.length; index++) {
        await getBase64Image(document.querySelector("#barcode-" + valDrawingId[index] + "[data-order='" + valOrderLabel[index] + "']")).then(function (dataURL) {
          $('.wrap-barcode-box').find('svg').hide()
          console.log('dataURL', dataURL)
          document.querySelector(`#barcode-box${valOrderLabel[index]}`).innerHTML += `<img style="width: 100%;" src="${dataURL}" alt="">`;
          console.log('index+1', `#barcode-box${valOrderLabel[index]}`)
        })
      }

      resolve('ok')
    })
  }

  if ($(el).val() == 'editPdf') {
    $('#modal-print-preview').attr('type', 'preview')
    $('.select-drawing-id-label').show()
    $('.no-data-label').show()
    $('.box-label-print').css('opacity', '1')
    $('.wrap-data-label-print').hide()
  }

  if ($(el).val() == 'generatePdf') {
    // PRINT PDF CONTENT
    $('.content-wrap .row-plugin').remove();
    $('.content-wrap').append('<div class="row-plugin"> <script src="../../assets/plugins/html2canvas/html2canvas-1-4-1.min.js"></script> <script src="../../assets/plugins/jspdf/jspdf-2-5-1.umd.min.js"></script></div>');
    pdfWidth = canvasWidth
    pdfHeight = canvasHeight
    canvasName = 'page-canvas-drawing'
    canvasType = 'P'
    countPage = $('#report-print-temp .canvas-content').length
    fileType = 'fileTab'
    fileName = false
    await generateMultipelPDF(pdfWidth, pdfHeight, canvasName, canvasType, countPage, fileType, fileName).then(() => {
      // AFTER PRINT
      $('.row-plugin').remove();
    })
  }
  
  setTimeout(() => {
    closeLoader()
  }, 3000);
}

async function generateMultipelPDF(pdfWidth, pdfHeight, canvasName, canvasType, countPage, fileType, fileName) {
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

// async function generateMultipelPDF(canvasName, canvasType, countPage, fileType, fileName) {
//   return new Promise(async (resolve, reject) => {
//     await setTimeout(async () => {
//       var jsPDF = window.jspdf.jsPDF;
//       const ttlPage = countPage
//       if (canvasType == 'L') {
//         var PDF_Width = 1084.717
//         var PDF_Height = 793.70
//         var doc = new jsPDF('L', 'px', [PDF_Width, PDF_Height])
//       }
//       if (canvasType == 'P') {
//         var PDF_Width = 793.70
//         var PDF_Height = 1084.717
//         var doc = new jsPDF('P', 'px', [PDF_Width, PDF_Height])
//       }

//       for (let i = 0; i < ttlPage; i++) {
//         if (i > 0) {
//           doc.addPage();
//         }
//         const pageElement = await document.getElementById(`${canvasName}${i + 1}`);
//         const yPosition = i * PDF_Height;
//         if (pageElement) {
//           await doc.html(pageElement, {
//             x: 0,
//             y: yPosition
//           });
//         }
//       }
//       if (fileType == 'filePdf') {
//         doc.save(fileName + '.pdf');
//       }
//       if (fileType == 'fileTab') {
//         window.open(doc.output('bloburl'));
//       }
//       resolve('ok');
//     }, 2000);
//   });
  
// }
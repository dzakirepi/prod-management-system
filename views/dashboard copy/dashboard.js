clearIntervalAndFeatureDashboard()
dragDropElementFolder()

document.querySelector('#title-branch').innerHTML = `<i class="fa fa-map"></i> ${userInfo['Branch_name']} BRANCH`

function backHome(){
  document.getElementById('gallery-category').style.display = 'block';
  document.getElementById('gallery-files').style.display = 'block';
  document.getElementById('gallery-folder').style.display = 'none';
}

function categoryContent() {
  document.getElementById('gallery-category').style.display = 'none';
  document.getElementById('gallery-files').style.display = 'none';
  document.getElementById('gallery-folder').style.display = 'block';
}

// FUNCTION TO SET LAYOUT GALLERY --ir
document.querySelectorAll('.gallery-layout-opt').forEach(layout => {
  layout.onclick = function(){
    setAndremoveClassActive(layout, '.gallery-layout-opt', '#gallery-layout')
    document.querySelector('#content-dashboard').classList.remove('list')
    if(layout.value == 'list') document.querySelector('#content-dashboard').classList.add('list')
  }
})

// FUNCTION TO LOAD CATEGORY BOXES ON GALLERY --ir
// loadCategoryBox()
// function loadCategoryBox() {
//   for (const category in categoryLists) {
//     icon = `${categoryLists[category]['type_file']}`
//     document.querySelector('#gallery-category .content-all-category').innerHTML += `
//       <section class="gallery-box gallery-category">
//         <i class="icon-menu box-${icon} ${iconCategory[icon]}"></i>
//         <label class="title-menu">${categoryLists[category]['category_name']}</label>
//         <span class="total-files">20 Files</span>
//         <span class="last-update">${returnSelectedDateConvert(categoryLists[category]['last_update'], 'ymdhisText')}</span>
//         <span class="last-update-by">${firstUppercase(categoryLists[category]['last_update_by'])}</span>
//         <i class="fas fa-chevron-right right-icon"></i>
//       </section>
//     `
//   }
// }

// FUNCTION TO LOAD BRANCH BOXES ON GALLERY --ir
loadBranchBox()
function loadBranchBox() {
  for (const branch in branchLists) {
    if(userInfo['Branch_code'] != "00" && userInfo['Branch_code'] != branch) continue
    if(branch == "00") continue
    icon = `${branchLists[branch]['icon']}`
    document.querySelector('#gallery-folder .content-all-folder').innerHTML += `
      <section class="box-folder">
        <section class="gallery-box gallery-folder" draggable="true">
          <img class="icon-menu" src="../../assets/icons/folder-icon.svg" alt="">
          <label class="title-menu">${branchLists[branch]['province_name']}</label>
          <span class="total-files">6 Files</span>
          <i class="fas fa-ellipsis-v right-icon"></i>
        </section>
      </section>
    `
  }
}

// FUNCTION TO OPEN E-LIBRARY --ir
function openGallery() {
  window.location = `${window.location.protocol}//${window.location.hostname}:1133/gallery`
}
dragDropElementFolder()

document.querySelector('#title-branch').innerHTML = `<i class="fa fa-map"></i> Gallery e-Library`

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

// FUNCTION TO SET MENU HEADER --ir
document.querySelectorAll('#menu-header-lists a').forEach(button => {
  button.onclick = function(){
    setAndremoveClassActive(button, '.menu-list', '#menu-header-lists')
  }
})

arrNames = ['bayu', 'dewi', 'rubi', 'rivan', 'munadi']
for (const name of arrNames) {
  document.querySelector('#gallery-favorite .content-all-favorite').innerHTML += `
    <div class="favorite-box shadow-bottom-right">
      <div class="img-wrapper">
        <div class="img-wrapper-top">
          <label class="favorite-selected"><i class="fa fa-star"></i></label>
          <button class="box-share"><i class="fa fa-share"></i></button>
          <button class="box-love"><i class="fa fa-heart"></i></button>
        </div>
        <img src="../../assets/photos/${name}.jpg" alt="">
        <button class="box-location"><i class="fa fa-building"></i> DKI Jakarta</button>
      </div>
      <label class="box-name">${firstUppercase(name)}</label>
      <div class="box-infos">
        <button class="box-info box-info-category"> <i class="fa fa-list"></i> Categories : 2</button>
        <button class="box-info box-info-tag"> <i class="fa fa-map-marker"></i> Geo Tag : 1</button>
        <button class="box-info box-info-event"> <i class="fa fa-clock"></i> Event : 2</button>
      </div>
      <label class="box-files-count">6 Photos (.jpeg, .png, .jpg)</label>
    </div>
  `
}

// FUNCTION TO LOAD CATEGORY BOXES ON GALLERY --ir
// loadCategoryBox()
// function loadCategoryBox() {
//   $.ajax({
//     url: '/loadCategory',
//     type: 'GET',
//     // beforeSend: () => openLoader(),
//     success: (res) => {
//       categoryLists = res.data
//       for (const category in categoryLists) {
//         icon = `${categoryLists[category]['type_file']}`
//         document.querySelector('#gallery-category .content-all-category').innerHTML += `
//           <section class="gallery-box gallery-category">
//             <i class="icon-menu box-${icon} ${iconCategory[icon]}"></i>
//             <label class="title-menu">${categoryLists[category]['category_name']}</label>
//             <span class="total-files">20 Files</span>
//             <span class="last-update">${returnSelectedDateConvert(categoryLists[category]['last_update'], 'ymdhisText')}</span>
//             <span class="last-update-by">${firstUppercase(categoryLists[category]['last_update_by'])}</span>
//             <i class="fas fa-chevron-right right-icon"></i>
//           </section>
//         `

//         document.querySelector('#gallery-sidebar-category-lists').innerHTML += `
//           <button class="title-menu">${categoryLists[category]['category_name']}</button>
//         `
//       }
//     },
//     error(xhr) {
//       const { responseText, statusText } = xhr
//       Swal.fire({
//         icon: 'error',
//         text: responseText,
//         title: statusText,
//       })
//     },
//     complete: () => {
//     },
//   })
// }

// // FUNCTION TO LOAD BRANCH BOXES ON GALLERY --ir
// loadBranchBox()
// function loadBranchBox() {
//   $.ajax({
//     url: '/loadBranch',
//     type: 'GET',
//     // beforeSend: () => openLoader(),
//     success: (res) => {
//       branchLists = res.data
//       for (const branch in branchLists) {
//         if(branch == "00") continue
//         icon = `${branchLists[branch]['icon']}`
//         document.querySelector('#gallery-folder .content-all-folder').innerHTML += `
//           <section class="box-folder">
//             <section class="gallery-box gallery-folder" draggable="true">
//               <img class="icon-menu" src="../../assets/icons/folder-icon.svg" alt="">
//               <label class="title-menu">${branchLists[branch]['province_name']}</label>
//               <span class="total-files">6 Files</span>
//               <i class="fas fa-ellipsis-v right-icon"></i>
//             </section>
//           </section>
//         `
        
//         document.querySelector('#gallery-sidebar-branch-lists').innerHTML += `
//           <button class="title-menu">${setTitleCase(branchLists[branch]['province_name'])}</button>
//         `
//       }
//     },
//     error(xhr) {
//       const { responseText, statusText } = xhr
//       Swal.fire({
//         icon: 'error',
//         text: responseText,
//         title: statusText,
//       })
//     },
//     complete: () => {
//     },
//   })
// }

//DRAGG & DROP USING ELMENN FOLDER
function dragDropElementFolder(){
  const boxFolder = document.querySelectorAll('.box-folder')
  
  boxFolder.forEach(boxFolderSection =>{
    boxFolderSection.addEventListener("dragstart", () => {
      boxFolderSection.classList.add("dragging")
    })
    boxFolderSection.addEventListener("dragover", (e) =>{
      e.preventDefault();
      boxFolderSection.classList.add("hovered")
    })
    boxFolderSection.addEventListener("dragleave", () =>{
      boxFolderSection.classList.remove("hovered")
    })
    boxFolderSection.addEventListener("drop", () =>{
      console.log(boxFolderSection)
      document.querySelector('.box-folder.dragging').remove()
    })
    boxFolderSection.addEventListener("dragend", () =>{
      boxFolderSection.classList.remove("dragging")
    })
  })
}

// FUNCTION TO OPEN E-LIBRARY --ir
function openELIB() {
  window.location = `${window.location.protocol}//${window.location.hostname}:1122/pms`
}
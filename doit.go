package main

import (
	"fmt"
	"log"
	"net/http"
	CONFIG "pms/config"
	INDEX "pms/module/index"
	MASTER "pms/module/master"
	PROCESS "pms/module/process"
	SALES "pms/module/sales"
	TRANSACTION "pms/module/transaction"
	USER "pms/module/user"

	"github.com/gorilla/handlers"
	"github.com/gorilla/mux"
)

func main() {
	r := mux.NewRouter()

	r.PathPrefix("/views/").Handler(http.StripPrefix("/views/", http.FileServer(http.Dir("views"))))
	r.PathPrefix("/assets/").Handler(http.StripPrefix("/assets/", http.FileServer(http.Dir("assets"))))
	r.PathPrefix("/file/").Handler(http.StripPrefix("/file/", http.FileServer(http.Dir("file"))))

	db, err := CONFIG.Connect_db()
	if err != nil {
		panic(err)
	}
	defer db.Close()

	r.HandleFunc("/", INDEX.Login)
	r.HandleFunc("/pms", INDEX.Index)
	r.HandleFunc("/checkLogin", INDEX.CheckLogin)
	r.HandleFunc("/getMenus", INDEX.GetMenus)
	r.HandleFunc("/logout", INDEX.Logout)
	r.HandleFunc("/specialAccess/{key}", INDEX.SpecialAccess)

	r.HandleFunc("/checkUsername", USER.CheckUsername)
	r.HandleFunc("/loadUserMenu", USER.LoadUserMenu)
	r.HandleFunc("/loadUserLists", USER.LoadUserLists)
	r.HandleFunc("/loadGroupPositon", USER.LoadGroupPositon)
	r.HandleFunc("/deleteUser", USER.DeleteUser)
	r.HandleFunc("/updateUser", USER.UpdateUser)
	r.HandleFunc("/addUser", USER.AddUser)
	r.HandleFunc("/addGroup", USER.AddGroup)
	r.HandleFunc("/deleteGroup", USER.DeleteGroup)
	r.HandleFunc("/renameGroup", USER.RenameGroup)
	r.HandleFunc("/checkPass", USER.CheckPass)
	r.HandleFunc("/changePass", USER.ChangePass)
	r.HandleFunc("/updateMenuLevel", USER.UpdateMenuLevel)
	r.HandleFunc("/updateDefaultSlideshow", USER.UpdateDefaultSlideshow)
	r.HandleFunc("/updateUserSetting", USER.UpdateUserSetting)
	r.HandleFunc("/loadUserSettings", USER.LoadUserSettings)

	r.HandleFunc("/loadTrxProcess", TRANSACTION.LoadTxrProcess)

	r.HandleFunc("/loadSettings", MASTER.LoadSettings)
	r.HandleFunc("/updateTimerSessionSetting", MASTER.UpdateTimerSessionSetting)
	r.HandleFunc("/updateMainRunningText", MASTER.UpdateMainRunningText)
	r.HandleFunc("/loadKurs", MASTER.LoadKurs)
	r.HandleFunc("/loadCustomer", MASTER.LoadCustomer)
	r.HandleFunc("/loadMaterial", MASTER.LoadMaterial)
	r.HandleFunc("/loadCountries", MASTER.LoadCountries)
	r.HandleFunc("/updateKurs", MASTER.UpdateKurs)
	r.HandleFunc("/updateCustomer", MASTER.UpdateCustomer)
	r.HandleFunc("/uploadCustomer", MASTER.UploadCustomer)
	r.HandleFunc("/deleteCustomer", MASTER.DeleteCustomer)
	r.HandleFunc("/loadTypeProduct", MASTER.LoadTypeProduct)
	r.HandleFunc("/loadProcess", MASTER.LoadProcess)
	r.HandleFunc("/updateProcess", MASTER.UpdateProcess)
	r.HandleFunc("/deleteProcess", MASTER.DeleteProcess)
	// r.HandleFunc("/loadEmployee", MASTER.LoadEmployee)

	r.HandleFunc("/loadSales", SALES.LoadSales)
	r.HandleFunc("/loadCustReportOverview", SALES.LoadCustReportOverview)
	r.HandleFunc("/loadSalesReportOverview", SALES.LoadSalesReportOverview)
	r.HandleFunc("/loadSalesReportDetail", SALES.LoadSalesReportDetail)
	r.HandleFunc("/loadProcessAggregations", SALES.LoadProcessAggregations)
	r.HandleFunc("/lastJobNumber", SALES.LastJobNumber)
	r.HandleFunc("/addSales", SALES.AddSales)
	r.HandleFunc("/setDrawingProcessPrint", SALES.SetDrawingProcessPrint)
	r.HandleFunc("/clearDrawingProcessPrint", SALES.ClearDrawingProcessPrint)
	r.HandleFunc("/updateSales", SALES.UpdateSales)
	r.HandleFunc("/updateProductOrder", SALES.UpdateProductOrder)
	r.HandleFunc("/updateQuo", SALES.UpdateQuo)
	r.HandleFunc("/loadQuo", SALES.LoadQuo)
	r.HandleFunc("/loadQuotationDetail", SALES.LoadQuotationDetail)
	r.HandleFunc("/loadQuoView", SALES.LoadQuoView)
	r.HandleFunc("/approveQuo", SALES.ApproveQuo)
	r.HandleFunc("/loadSalesHeader", SALES.LoadSalesHeader)
	r.HandleFunc("/loadOrderDetail", SALES.LoadOrderDetail)
	r.HandleFunc("/countQuotation", SALES.CountQuotation)
	r.HandleFunc("/countSalesOrder", SALES.CountSalesOrder)
	r.HandleFunc("/loadPoList", SALES.LoadPoList)
	r.HandleFunc("/getPoData", SALES.GetPoData)
	r.HandleFunc("/getPohd", SALES.GetPohd)
	r.HandleFunc("/genHdSales", SALES.GenHdSales)
	r.HandleFunc("/genDrawId", SALES.GenDrawId)
	r.HandleFunc("/loadPrintExcel", SALES.LoadPrintExcel)
	r.HandleFunc("/loadPrintExcelPo", SALES.LoadPrintExcelPo)
	r.HandleFunc("/updateReprocess", SALES.UpdateReprocess)

	r.HandleFunc("/loadOrderProcess", PROCESS.LoadOrderProcess)
	r.HandleFunc("/setProcesses", PROCESS.SetProcesses)
	r.HandleFunc("/scanProcess", PROCESS.ScanProcess)
	r.HandleFunc("/retractProcess", PROCESS.RetractProcess)
	r.HandleFunc("/updateCheckboxReproses", PROCESS.UpdateCheckboxReproses)
	r.HandleFunc("/updateCheckboxPrint", PROCESS.UpdateCheckboxPrint)

	r.HandleFunc("/loadLogTrail", MASTER.LoadLogTrail)
	r.HandleFunc("/deleteLogTrail", MASTER.DeleteLogTrail)

	fmt.Println("go CPI, do it")

	// log.Fatal(http.ListenAndServe(CONIG.Server(), nil))
	headersOk := handlers.AllowedHeaders([]string{"*"})
	originsOk := handlers.AllowedOrigins([]string{"*"})
	methodsOk := handlers.AllowedMethods([]string{"GET", "HEAD", "POST", "PUT", "OPTIONS"})
	log.Fatal(http.ListenAndServe(CONFIG.Server(), handlers.CORS(originsOk, headersOk, methodsOk)(r)))
	// Function Setup Up SSL Di VPS
	// log.Fatal(http.ListenAndServeTLS(CONFIG.Server(), "digital-optima.com.crt", "digital-optima.com.key", handlers.CORS(originsOk, headersOk, methodsOk)(r)))
}

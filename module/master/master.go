package master

import (
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
	CONFIG "pms/config"
	"pms/module/model"
	MODEL "pms/module/model"
	STRUCTS "pms/structs"
	"strconv"
	"strings"
	"time"

	"github.com/360EntSecGroup-Skylar/excelize"
)

const PATH_TXT_test = "./assets/excel/"

func LoadSettings(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	q := `SELECT * FROM mst_general_settings LIMIT 1`

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)

	results := map[int32]STRUCTS.SettingLists{}

	for rows.Next() {
		var (
			Timer_session     int32
			Countdown_session int32
			Default_password  string
			Running_text      string
		)

		err = rows.Scan(&Timer_session, &Countdown_session, &Default_password, &Running_text)
		if err != nil {
			panic(err)
		}
		results[0] = STRUCTS.SettingLists{
			Timer_session:     Timer_session,
			Countdown_session: Countdown_session,
			Default_password:  Default_password,
			Running_text:      Running_text,
		}
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(results)
}

func UpdateTimerSessionSetting(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	timeBefore := r.FormValue("timeBefore")
	timeAfter := r.FormValue("timeAfter")
	act := r.FormValue("act")
	textQ := r.FormValue("textQ")
	textTime := r.FormValue("textTime")

	table := "mst_general_settings"
	var result, logInfo string

	where := "1=1"
	set := "" + act + "_session = '" + timeAfter + "'"
	update := MODEL.Update(set, where, table)
	if update != nil {
		result = "failed"
		logInfo = "Failed to change " + textQ + " from " + timeBefore + " " + textTime + " to " + timeAfter + " " + textTime + "."
	} else {
		result = "success"
		logInfo = "Success to change " + textQ + " from " + timeBefore + " " + textTime + " to " + timeAfter + " " + textTime + "."
	}

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "Auto Logout Session", "Set "+act+" session auto logout ", logInfo, result)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(result)
}

func UpdateMainRunningText(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	runningTextBefore := r.FormValue("runningTextBefore")
	runningTextUpdate := r.FormValue("runningTextUpdate")
	textQ := r.FormValue("textQ")

	table := "mst_general_settings"
	var result, logInfo string

	where := "1=1"
	set := "running_text = '" + runningTextUpdate + "'"
	update := MODEL.Update(set, where, table)
	if update != nil {
		result = "failed"
		logInfo = "Failed to change " + textQ + " from " + runningTextBefore + " <br> to " + runningTextUpdate + "."
	} else {
		result = "success"
		logInfo = "Success to change " + textQ + " from " + runningTextBefore + " <br> to " + runningTextUpdate + "."
	}

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "Running Text Dashboard", "Set running text on main dashboard ", logInfo, result)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(result)
}

func LoadKurs(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	var whereInnerJoin, whereDistinct, whereMaxDate, whereGroupBy string

	whereDistinct = `a.kurs,`
	whereMaxDate = `a.kurs_update,`
	newest := r.FormValue("newest")
	if newest != "" {
		whereInnerJoin = `
			INNER JOIN (
			  SELECT 
			      kurs,
			      MAX(kurs_update) AS max_kurs_update
			  FROM 
			      mst_kurs
			  GROUP BY 
			      kurs
			) subquery 
			ON 
			  A.kurs = subquery.kurs AND A.kurs_update = subquery.max_kurs_update 
		`
		// whereDistinct = `DISTINCT ON (a.kurs),`
		// whereMaxDate = `
		// 	MAX(a.kurs_update) AS newest_kurs_update,
		// `
		// whereGroupBy = `
		// 	GROUP BY a.id, a.kurs, a.kurs_before, a.kurs_after, a.kurs_update, a.kurs_update_by, b.country_name, b.country_curr, b.country_curr_symbol, b.country_curr_name
		// `
	}

	q := `SELECT 
				a.id,
				` + whereDistinct + `
				a.kurs_before,
				a.kurs_after,
				` + whereMaxDate + `
				TO_CHAR(a.kurs_update, 'YYYY-MM-DD HH:MI:SS') as kurs_update,
		    a.kurs_update_by,
		    b.country_name,
		    b.country_curr,
		    b.country_curr_symbol,
		    b.country_curr_name
		FROM
			mst_kurs a 
			LEFT JOIN mst_country b ON b.country_code = a.kurs
			` + whereInnerJoin + `
		WHERE
		    1 = 1
		` + whereGroupBy + `
		ORDER BY a.kurs_update DESC;`

	fmt.Println(q)

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)
	defer db.Close()

	results := map[string]STRUCTS.Kurs{}

	var No int32
	for rows.Next() {
		No++

		var (
			Id                  int32
			Kurs                string
			Kurs_before         float32
			Kurs_after          float32
			Kurs_update_new     string
			Kurs_update         string
			Kurs_update_by      string
			Country_name        string
			Country_curr        string
			Country_curr_symbol string
			Country_curr_name   string
		)

		err = rows.Scan(
			&Id,
			&Kurs,
			&Kurs_before,
			&Kurs_after,
			&Kurs_update_new,
			&Kurs_update,
			&Kurs_update_by,
			&Country_name,
			&Country_curr,
			&Country_curr_symbol,
			&Country_curr_name,
		)
		if err != nil {
			panic(err)
		}
		keyValue := strconv.Itoa(int(Id))
		if newest != "" {
			keyValue = Kurs
		}
		results[keyValue] = STRUCTS.Kurs{
			No:                  No,
			Id:                  Id,
			Kurs:                Kurs,
			Kurs_before:         Kurs_before,
			Kurs_after:          Kurs_after,
			Kurs_update:         Kurs_update,
			Kurs_update_by:      Kurs_update_by,
			Country_name:        Country_name,
			Country_curr:        Country_curr,
			Country_curr_symbol: Country_curr_symbol,
			Country_curr_name:   Country_curr_name,
		}
	}

	response := STRUCTS.Response{
		Status:  "success",
		Message: "Get Master Kurs is success",
		Data:    results,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func LoadCustomer(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	q := `SELECT 
			d.customer_id,
			d.customer_name,
			d.customer_type,
			d.customer_alias,
			d.country_code,
			COALESCE(d.customer_address, '-') AS customer_address,
			COALESCE(d.customer_npwp, '-') AS customer_npwp,
			COALESCE(d.customer_npwp16, '-') AS customer_npwp16,
			COALESCE(d.customer_telp, '-') AS customer_telp,
			COALESCE(d.customer_field, '-') AS customer_fax,
			COALESCE(d.customer_website, '-') AS customer_website,
			b.country_name,
			COALESCE(d.customer_att, '-') AS customer_att,
			COALESCE(d.customer_email, '-') AS customer_email
		  FROM
			mst_customer d 
			LEFT JOIN mst_country b ON d.country_code = b.country_code 
		  WHERE
			1 = 1;`

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)
	defer db.Close()

	results := map[string]STRUCTS.Customer{}

	var No int32
	for rows.Next() {
		No++

		var Customer_id,
			Customer_name,
			Customer_type,
			Customer_alias,
			Country_code,
			Customer_address,
			Customer_npwp,
			Customer_npwp16,
			Customer_telp,
			Customer_fax,
			Customer_website,
			Country_name,
			Customer_att,
			Customer_email string

		err = rows.Scan(
			&Customer_id,
			&Customer_name,
			&Customer_type,
			&Customer_alias,
			&Country_code,
			&Customer_address,
			&Customer_npwp,
			&Customer_npwp16,
			&Customer_telp,
			&Customer_fax,
			&Customer_website,
			&Country_name,
			&Customer_att,
			&Customer_email,
		)
		if err != nil {
			panic(err)
		}
		results[Customer_id] = STRUCTS.Customer{
			No:               No,
			Customer_id:      Customer_id,
			Customer_name:    Customer_name,
			Customer_type:    Customer_type,
			Customer_alias:   Customer_alias,
			Country_code:     Country_code,
			Customer_address: Customer_address,
			Customer_npwp:    Customer_npwp,
			Customer_npwp16:  Customer_npwp16,
			Customer_telp:    Customer_telp,
			Customer_fax:     Customer_fax,
			Customer_website: Customer_website,
			Country_name:     Country_name,
			Customer_att:     Customer_att,
			Customer_email:   Customer_email,
		}
	}

	response := STRUCTS.Response{
		Status:  "success",
		Message: "Get Master Customer is success",
		Data:    results,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func LoadMaterial(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	q := `SELECT * FROM mst_material`

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)

	results := map[string]STRUCTS.Material{}

	var No int32
	for rows.Next() {
		No++

		var Material string

		err = rows.Scan(&Material)
		if err != nil {
			panic(err)
		}
		results[Material] = STRUCTS.Material{
			No:       No,
			Material: Material,
		}
	}

	response := STRUCTS.Response{
		Status:  "success",
		Message: "Get Master Material is success",
		Data:    results,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func LoadCountries(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	q := `SELECT a.* FROM mst_country a WHERE 1=1 AND country_code != 'OT' AND country_code != 'USA'`

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)

	results := map[string]STRUCTS.Country{}

	var No int32
	for rows.Next() {
		No++

		var (
			Country_code        string
			Country_name        string
			Country_curr        string
			Country_curr_symbol string
			Country_curr_name   string
		)

		err = rows.Scan(
			&Country_code,
			&Country_name,
			&Country_curr,
			&Country_curr_symbol,
			&Country_curr_name,
		)
		if err != nil {
			panic(err)
		}
		results[Country_code] = STRUCTS.Country{
			No:                  No,
			Country_code:        Country_code,
			Country_name:        Country_name,
			Country_curr:        Country_curr,
			Country_curr_symbol: Country_curr_symbol,
			Country_curr_name:   Country_curr_name,
		}
	}

	response := STRUCTS.Response{
		Status:  "success",
		Message: "Get Master Countries is success",
		Data:    results,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func UploadCustomer(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	fmt.Println("File Upload Endpoint Hit")
	currentTimes := time.Now()

	r.ParseMultipartForm(10 << 20)

	file, handler, err := r.FormFile("file")
	if err != nil {
		fmt.Println("Error Retrieving the File")
		fmt.Println(err)
		return
	}
	defer file.Close()
	fmt.Printf("Uploaded File: %+v\n", handler.Filename)
	fmt.Printf("File Size: %+v\n", handler.Size)
	fmt.Printf("MIME Header: %+v\n", handler.Header)

	fmt.Println(currentTimes)

	fileBytes, err := ioutil.ReadAll(file)
	if err != nil {
		fmt.Println(err)
	}

	create_date := currentTimes.Format("2006-01-02")

	err2 := ioutil.WriteFile(PATH_TXT_test+create_date+" "+handler.Filename, fileBytes, 0666)
	if err2 != nil {
		fmt.Println(err2)
	}

	FileName := PATH_TXT_test + create_date + " " + handler.Filename
	fmt.Fprintf(w, "Successfully Uploaded File\n")

	f, err := excelize.OpenFile(FileName)
	if err != nil {
		fmt.Println(err)
	}

	var names string
	for index, name := range f.GetSheetMap() {
		if index == 1 {
			names = name
		}
	}

	rows := f.GetRows("Sheet1")
	result := "success"

	for i := 0; i < len(rows); i++ {
		customer_id := strings.Replace(f.GetCellValue(names, fmt.Sprintf("A%d", i)), "'", "", -1)
		customer_name := strings.Replace(f.GetCellValue(names, fmt.Sprintf("B%d", i)), "'", "", -1)
		fmt.Println(customer_id, customer_name)
		query := "INSERT INTO mst_customer (customer_id, customer_name) VALUES ('" + customer_id + "','" + customer_name + "')"
		fmt.Println(query)
		_, errExec := db.Query(query)
		if errExec != nil {
			result = "failed"
			fmt.Println(errExec.Error())
			return
		}
	}

	var logInfo string
	if result != "success" {
		logInfo = "Failed to upload file customer :  " + handler.Filename + "."
	} else {
		logInfo = "Successfully upload file customer :  " + handler.Filename + "."
	}
	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	fmt.Println(result, logInfo)

	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "Customer", "Upload Customer", logInfo, result)

	response, err := json.Marshal(result)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-type", "application/json")
	w.Write(response)
}

func UpdateKurs(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	act := r.FormValue("act")
	kurs_text := r.FormValue("kurs_text")
	kurs := r.FormValue("kurs")
	kurs_before := r.FormValue("kurs_before")
	kurs_after := r.FormValue("kurs_after")
	kurs_update_by := r.FormValue("kurs_update_by")
	table := "mst_kurs"
	var result, logInfo string

	column := "kurs, kurs_before, kurs_after, kurs_update_by"
	values := "'" + kurs + "', " + kurs_before + ", " + kurs_after + ", '" + kurs_update_by + "'"
	insert := MODEL.Insert(column, values, table)
	if insert != nil {
		result = "failed"
		logInfo = "Failed to " + act + " exchange rate. <br> Currency : " + kurs_text + " <br> Exchange Rate Before : " + kurs_before + " <br> Exchange Rate After : " + kurs_after + " <br> Update By : " + kurs_update_by + ""
	} else {
		result = "success"
		logInfo = "Success to " + act + " exchange rate. <br> Currency : " + kurs_text + " <br> Exchange Rate Before : " + kurs_before + " <br> Exchange Rate After : " + kurs_after + " <br> Update By : " + kurs_update_by + ""
	}

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "Exchange Currency Rate", "Update exchange rate", logInfo, result)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(result)
}

func UpdateCustomer(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	act := r.FormValue("act")
	customer_id := r.FormValue("customer_id")
	customer_name := r.FormValue("customer_name")
	customer_type := r.FormValue("customer_type")
	customer_alias := r.FormValue("customer_alias")
	country_code := r.FormValue("country_code")
	address_name := r.FormValue("address_name")
	number_phone := r.FormValue("number_phone")
	number_fax := r.FormValue("number_fax")
	npwp_number := r.FormValue("npwp_number")
	customer_npwp := r.FormValue("customer_npwp")
	customer_website := r.FormValue("customer_website")
	customer_pic := r.FormValue("customer_pic")
	email := r.FormValue("email")
	table := "mst_customer"
	var result, logInfo string

	if act == "add" {
		column := "customer_id, customer_name, customer_type, customer_alias, country_code, customer_address, customer_telp, customer_field, customer_email, customer_npwp, customer_npwp16, customer_website, customer_att"
		values := "'" + customer_id + "', '" + customer_name + "', '" + customer_type + "', '" + customer_alias + "', '" + country_code + "','" + address_name + "','" + number_phone + "','" + number_fax + "','" + email + "', '" + npwp_number + "','" + customer_npwp + "','" + customer_website + "', '" + customer_pic + "'"
		insert := MODEL.Insert(column, values, table)
		if insert != nil {
			result = "failed"
		} else {
			result = "success"
		}
	} else {
		where := "customer_id = '" + customer_id + "'"
		set := "customer_name = '" + customer_name + "', customer_type = '" + customer_type + "', customer_alias = '" + customer_alias + "', country_code = '" + country_code + "', customer_address = '" + address_name + "', customer_telp = '" + number_phone + "', customer_field = '" + number_fax + "', customer_email = '" + email + "', customer_npwp = '" + npwp_number + "', customer_npwp16 = '" + customer_npwp + "', customer_website = '" + customer_website + "', customer_att = '" + customer_pic + "'"
		update := MODEL.Update(set, where, table)
		if update != nil {
			result = "failed"
		} else {
			result = "success"
		}
	}

	if result == "failed" {
		result = "failed"
		logInfo = "Failed to " + act + " customer. <br> customer ID : " + customer_id + " <br> Customer Name : " + customer_name + " <br> Customer Alias : " + customer_alias + " <br> Country Code : " + country_code + " <br> Address Name : " + address_name + "<br> Number Phone : " + number_phone + "<br> Email : " + email + ""
	} else {
		logInfo = "Success to " + act + " customer. <br> customer ID : " + customer_id + " <br> Customer Name : " + customer_name + " <br> Customer Alias : " + customer_alias + " <br> Country Code : " + country_code + " <br> Address Name : " + address_name + "<br> Number Phone : " + number_phone + "<br> Email : " + email + ""
		result = "success"
	}

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "customer Lists", act+" customer", logInfo, result)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(result)
}

func handleError(w http.ResponseWriter, status, logInfo string, err error) {
	http.Error(w, err.Error(), http.StatusInternalServerError)
}

func DeleteCustomer(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer db.Close()

	id := r.FormValue("id")
	customerName := r.FormValue("customerName")

	table := "mst_customer"
	where := "customer_id = '" + id + "'"
	deleteErr := model.Delete(where, table)
	if deleteErr != nil {
		status := "failed"
		logInfo := "Failed to delete customer. <br> Customer ID: " + id + " <br> Customer Name: " + customerName + ""
		handleError(w, status, logInfo, deleteErr)
		return
	}

	status := "success"
	logInfo := "Success to delete customer. <br> Customer ID: " + id + " <br> Customer Name: " + customerName + ""

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	model.Log(session.Values["Username"].(string), session.Values["Name"].(string), "customer Lists", "Delete customer", logInfo, status)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(status)
}

func LoadProcess(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	var whereProcess string
	process_lists := r.FormValue("process_lists")

	if process_lists != "" {
		whereProcess = ` AND process_id IN (` + process_lists + `)`
	}

	q := `SELECT * FROM mst_process a WHERE 1=1 ` + whereProcess + ` ORDER BY process_id ASC`
	fmt.Println(q)

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)

	results := map[string]STRUCTS.Process{}

	var No int32
	for rows.Next() {
		No++

		var Process_id, Process_name, Process_alias string

		err = rows.Scan(&Process_id, &Process_name, &Process_alias)
		if err != nil {
			panic(err)
		}
		results[Process_id] = STRUCTS.Process{
			No:            No,
			Process_id:    Process_id,
			Process_name:  Process_name,
			Process_alias: Process_alias,
		}
	}

	response := STRUCTS.Response{
		Status:  "success",
		Message: "Get Master Process is success",
		Data:    results,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func LoadTypeProduct(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	q := `SELECT * FROM mst_type_product a WHERE 1=1`

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)

	results := map[string]STRUCTS.ProductTypes{}

	var No int32
	for rows.Next() {
		No++

		var Product_type, Product_type_name string

		err = rows.Scan(&Product_type, &Product_type_name)
		if err != nil {
			panic(err)
		}
		results[Product_type] = STRUCTS.ProductTypes{
			Product_type:      Product_type,
			Product_type_name: Product_type_name,
		}
	}

	response := STRUCTS.Response{
		Status:  "success",
		Message: "Get Master Process is success",
		Data:    results,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

func UpdateProcess(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	act := r.FormValue("act")
	process_id := r.FormValue("process_id")
	process_name := r.FormValue("process_name")
	process_alias := r.FormValue("process_alias")
	table := "mst_process"
	var result, logInfo string

	if act == "add" {
		column := "process_id, process_name, process_alias"
		values := "'" + process_id + "', '" + process_name + "', '" + process_alias + "'"
		insert := MODEL.Insert(column, values, table)
		if insert != nil {
			result = "failed"
		} else {
			result = "success"
		}
	} else {
		where := "process_id = '" + process_id + "'"
		set := "process_name = '" + process_name + "', "
		set += "process_alias = '" + process_alias + "'"
		update := MODEL.Update(set, where, table)
		if update != nil {
			result = "failed"
		} else {
			result = "success"
		}
	}

	if result == "failed" {
		result = "failed"
		logInfo = "Failed to " + act + " process. <br> process ID : " + process_id + " <br> process Name : " + process_name + "" + " <br> process Alias : " + process_alias + ""
	} else {
		logInfo = "Success to " + act + " process. <br> [process] ID : " + process_id + " <br> process Name : " + process_name + "" + " <br> process Alias : " + process_alias + ""
		result = "success"
	}

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "process Lists", act+" process", logInfo, result)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(result)
}

func DeleteProcess(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer db.Close()

	id := r.FormValue("id")
	processName := r.FormValue("processName")

	table := "mst_process"
	where := "process_id = '" + id + "'"
	deleteErr := model.Delete(where, table)
	if deleteErr != nil {
		status := "failed"
		logInfo := "Failed to delete process. <br> Process ID: " + id + " <br> Process Name: " + processName + ""
		handleError(w, status, logInfo, deleteErr)
		return
	}

	status := "success"
	logInfo := "Success to delete process. <br> Process ID: " + id + " <br> Process Name: " + processName + ""

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	model.Log(session.Values["Username"].(string), session.Values["Name"].(string), "process Lists", "Delete process", logInfo, status)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(status)
}

func LoadLogTrail(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	startDate := r.FormValue("startDate")
	endDate := r.FormValue("endDate")
	dateFilter := r.FormValue("dateFilter")
	currentTime := time.Now()
	today := currentTime.Format("2006-01-02")

	var whereDateFilter, whereLimit string
	if dateFilter == "" {
		whereDateFilter = `AND DATE(a.log_date) = '` + today + `'`
		whereLimit = `LIMIT 20`
	} else {
		whereDateFilter = "AND DATE( a.log_date ) BETWEEN '" + startDate + "' AND '" + endDate + "'"
	}

	q := `
		SELECT
			log_id,
			log_date,
			log_time,
			a.username,
			a.name,
			COALESCE(c.position_id, 'Guest') as position_id,
			COALESCE(c.position_name, 'Guest') as position_name,
			menu,
			activity,
			activity_desc,
			info 
		FROM log_trail a
		LEFT JOIN mst_user b ON a.username = b.username 
		LEFT JOIN mst_user_position c ON b.group_position = c.position_id 
		WHERE 
			1=1
			AND a.status != 'deleted'
			AND activity != 'Delete log'
			` + whereDateFilter + `
		ORDER BY 
			log_id DESC
		` + whereLimit + `
	`

	// fmt.Println(q)

	rows, err := db.Query(q)
	CONFIG.CheckErr(err)

	results := map[int32]STRUCTS.LogTrail{}

	var No int32
	for rows.Next() {
		No++
		var (
			Log_id        string
			Log_date      string
			Log_time      string
			Username      string
			Name          string
			Position_id   string
			Position_name string
			Menu          string
			Activity      string
			Activity_desc string
			Info          string
		)

		err = rows.Scan(&Log_id, &Log_date, &Log_time, &Username, &Name, &Position_id, &Position_name, &Menu, &Activity, &Activity_desc, &Info)
		if err != nil {
			panic(err)
		}

		results[No] = STRUCTS.LogTrail{
			No:            No,
			Log_id:        Log_id,
			Log_date:      Log_date,
			Log_time:      Log_time,
			Username:      Username,
			Name:          Name,
			Position_id:   Position_id,
			Position_name: Position_name,
			Menu:          Menu,
			Activity:      Activity,
			Activity_desc: Activity_desc,
			Info:          Info,
		}
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(results)
}

func DeleteLogTrail(w http.ResponseWriter, r *http.Request) {
	db, err := CONFIG.Connect_db()
	CONFIG.CheckErr(err)
	defer db.Close()

	interval := r.FormValue("interval")

	session, _ := CONFIG.Store.Get(r, "prod-cpi-cookie")
	var status, logInfo string
	table := "log_trail"
	where := "log_date < DATE_SUB(now(), INTERVAL " + interval + " MONTH)"

	checkRow, err := MODEL.CheckRow(where, table)
	CONFIG.CheckErr(err)
	delete := MODEL.Delete(where, table)
	if delete != nil {
		status = "failed"
		logInfo = "Failed to delete log trail older than " + interval + " month."
	} else {
		status = "success-" + CONFIG.ConvertIntToString(int(checkRow))
		if checkRow > 0 {
			logInfo = "Success to delete log trail older than " + interval + " month. (" + CONFIG.ConvertIntToString(int(checkRow)) + " data(s))"
		} else {
			logInfo = "There are nothing to delete, there are no data older than " + interval + " month. "
			status = "info-" + CONFIG.ConvertIntToString(int(checkRow))
		}
	}
	MODEL.Log(session.Values["Username"].(string), session.Values["Name"].(string), "Audit Trail", "Delete log", logInfo, status)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(status)
}

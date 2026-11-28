package main

import (
	"fmt"
	"log"
	"net/http"
	CONFIG "pms/config"
	INDEX "pms/module/index"

	"github.com/gorilla/handlers"
	"github.com/gorilla/mux"
)

func main() {
	r := mux.NewRouter()

	r.PathPrefix("/views/").Handler(http.StripPrefix("/views/", http.FileServer(http.Dir("../views"))))
	r.PathPrefix("/assets/").Handler(http.StripPrefix("/assets/", http.FileServer(http.Dir("../assets"))))
	r.PathPrefix("/file/").Handler(http.StripPrefix("/file/", http.FileServer(http.Dir("../file"))))

	db, err := CONFIG.Connect_db()
	if err != nil {
		panic(err)
	}
	defer db.Close()

	r.HandleFunc("/gallery", INDEX.Gallery)
	// r.HandleFunc("/loadCategory", MASTER.LoadCategory)
	// r.HandleFunc("/loadBranch", MASTER.LoadBranch)

	fmt.Println("Go Gallery JR, do it")

	// log.Fatal(http.ListenAndServe(CONIG.Server(), nil))
	headersOk := handlers.AllowedHeaders([]string{"*"})
	originsOk := handlers.AllowedOrigins([]string{"*"})
	methodsOk := handlers.AllowedMethods([]string{"GET", "HEAD", "POST", "PUT", "OPTIONS"})
	log.Fatal(http.ListenAndServe(":1133", handlers.CORS(originsOk, headersOk, methodsOk)(r)))

	//Function Setup Up SSL Di VPS
	//log.Fatal(http.ListenAndServeTLS(CONFIG.Server(), "digital-optima.crt", "digital-optima.key", handlers.CORS(originsOk, headersOk, methodsOk)(r)))
}

//go:build !js

package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
)

type catalogProduct struct {
	ID          string `json:"id"`
	Price       int64  `json:"price"`
	OldPrice    int64  `json:"oldPrice"`
	IsAvailable bool   `json:"isAvailable"`
}

type cartRequest struct {
	Items []struct {
		ID  string `json:"id"`
		Qty int64  `json:"qty"`
	} `json:"items"`
	Delivery string `json:"delivery"`
	Promo    string `json:"promo"`
}

func cartHandler(catalog map[string]catalogProduct) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var request cartRequest
		body := http.MaxBytesReader(w, r.Body, 16*1024)
		if err := json.NewDecoder(body).Decode(&request); err != nil {
			http.Error(w, "Некорректные данные корзины", http.StatusBadRequest)
			return
		}
		fee, ok := deliveryFees[request.Delivery]
		if !ok || len(request.Items) > len(catalog) {
			http.Error(w, "Проверьте способ доставки или количество позиций", http.StatusBadRequest)
			return
		}
		var items []cartItem
		for _, line := range request.Items {
			product, exists := catalog[line.ID]
			if !exists || !product.IsAvailable || line.Qty < 1 || line.Qty > 9999 {
				http.Error(w, "Проверьте товар и количество", http.StatusBadRequest)
				return
			}
			items = append(items, cartItem{price: product.Price, quantity: line.Qty, oldPrice: product.OldPrice})
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(calculateCart(items, fee, request.Promo))
	}
}

func main() {
	data, err := os.ReadFile("data/products.json")
	if err != nil {
		log.Fatal(err)
	}
	var products []catalogProduct
	if err := json.Unmarshal(data, &products); err != nil {
		log.Fatal(err)
	}
	catalog := make(map[string]catalogProduct)
	for _, product := range products {
		catalog[product.ID] = product
	}

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/cart", cartHandler(catalog))

	files := http.FileServer(http.Dir("."))
	mux.Handle("GET /{$}", files)
	for _, page := range []string{"index", "catalog", "product", "cart", "order", "contacts", "about"} {
		mux.Handle("GET /"+page+".html", files)
	}
	for _, product := range products {
		mux.Handle("GET /product-"+product.ID+".html", files)
	}
	mux.Handle("GET /sitemap.xml", files)
	for _, directory := range []string{"css", "js", "images", "vendor", "wasm", "practices"} {
		mux.Handle("GET /"+directory+"/", files)
	}

	log.Println("GamingShop: http://127.0.0.1:8080")
	log.Fatal(http.ListenAndServe("127.0.0.1:8080", mux))
}

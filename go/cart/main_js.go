package main

import "syscall/js"

// На входе массив товаров с числовой ценой и количеством, а также тариф доставки.
func calculateForBrowser(_ js.Value, args []js.Value) any {
	input := args[0]
	items := make([]cartItem, input.Length())
	for index := range items {
		item := input.Index(index)
		items[index] = cartItem{
			price:    int64(item.Get("price").Float()),
			quantity: int64(item.Get("qty").Float()),
		}
	}

	result := calculateCart(items, int64(args[1].Float()))
	lineTotals := make([]any, len(result.lineTotals))
	for index, price := range result.lineTotals {
		lineTotals[index] = price
	}

	return map[string]any{
		"lineTotals":       lineTotals,
		"subtotal":         result.subtotal,
		"delivery":         result.delivery,
		"total":            result.total,
		"progress":         result.progress,
		"remaining":        result.remaining,
		"freeDeliveryFrom": freeDeliveryFrom,
	}
}

func main() {
	js.Global().Set("shopCalculateCart", js.FuncOf(calculateForBrowser))
	select {} // Оставляем функцию доступной для следующих вызовов из браузера.
}

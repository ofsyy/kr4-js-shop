package main

import "syscall/js"

// На входе массив товаров с числовой ценой и количеством, а также способ доставки.
func calculateForBrowser(_ js.Value, args []js.Value) any {
	input := args[0]
	items := make([]cartItem, input.Length())
	for index := range items {
		item := input.Index(index)
		items[index] = cartItem{
			price:    int64(item.Get("price").Float()),
			quantity: int64(item.Get("qty").Float()),
			oldPrice: int64(item.Get("oldPrice").Float()),
		}
	}

	result := calculateCart(items, deliveryFees[args[1].String()], args[2].String())
	lineTotals := make([]any, len(result.LineTotals))
	for index, price := range result.LineTotals {
		lineTotals[index] = price
	}

	return map[string]any{
		"promoDiscount":    result.PromoDiscount,
		"promoApplied":     result.PromoApplied,
		"lineTotals":       lineTotals,
		"subtotal":         result.Subtotal,
		"discount":         result.Discount,
		"delivery":         result.Delivery,
		"total":            result.Total,
		"progress":         result.Progress,
		"remaining":        result.Remaining,
		"freeDeliveryFrom": freeDeliveryFrom,
	}
}

func main() {
	js.Global().Set("shopCalculateCart", js.FuncOf(calculateForBrowser))
	select {} // Оставляем функцию доступной для следующих вызовов из браузера.
}

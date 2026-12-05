package main

const freeDeliveryFrom int64 = 10_000

type cartItem struct {
	price    int64
	quantity int64
}

type cartTotals struct {
	lineTotals []int64
	subtotal   int64
	delivery   int64
	total      int64
	progress   int64
	remaining  int64
}

// Суммы храним целыми числами в рублях.
func calculateCart(items []cartItem, deliveryFee int64) cartTotals {
	result := cartTotals{lineTotals: make([]int64, len(items))}

	for index, item := range items {
		lineTotal := item.price * item.quantity
		result.lineTotals[index] = lineTotal
		result.subtotal += lineTotal
	}

	if result.subtotal > 0 && result.subtotal < freeDeliveryFrom {
		result.delivery = deliveryFee
	}

	result.total = result.subtotal + result.delivery
	result.progress = min(result.subtotal, freeDeliveryFrom)
	result.remaining = freeDeliveryFrom - result.progress
	return result
}

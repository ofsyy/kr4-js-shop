package main

import "strings"

const freeDeliveryFrom int64 = 10_000

var deliveryFees = map[string]int64{"courier": 500, "pickup": 0, "post": 350}

type cartItem struct {
	price    int64
	quantity int64
	oldPrice int64
}

type cartTotals struct {
	PromoDiscount    int64   `json:"promoDiscount"`
	PromoApplied     bool    `json:"promoApplied"`
	LineTotals       []int64 `json:"lineTotals"`
	Subtotal         int64   `json:"subtotal"`
	Discount         int64   `json:"discount"`
	Delivery         int64   `json:"delivery"`
	Total            int64   `json:"total"`
	Progress         int64   `json:"progress"`
	Remaining        int64   `json:"remaining"`
	FreeDeliveryFrom int64   `json:"freeDeliveryFrom"`
}

// Суммы храним целыми числами в рублях.
func calculateCart(items []cartItem, deliveryFee int64, promo string) cartTotals {
	result := cartTotals{LineTotals: make([]int64, len(items)), FreeDeliveryFrom: freeDeliveryFrom}

	for index, item := range items {
		lineTotal := item.price * item.quantity
		result.LineTotals[index] = lineTotal
		result.Subtotal += lineTotal
		if item.oldPrice > item.price {
			result.Discount += (item.oldPrice - item.price) * item.quantity
		}
	}

	if result.Subtotal > 0 && result.Subtotal < freeDeliveryFrom {
		result.Delivery = deliveryFee
	}

	result.PromoApplied = strings.EqualFold(strings.TrimSpace(promo), "GAME5")
	if result.PromoApplied {
		result.PromoDiscount = result.Subtotal * 5 / 100
	}
	result.Total = result.Subtotal - result.PromoDiscount + result.Delivery
	result.Progress = min(result.Subtotal, freeDeliveryFrom)
	result.Remaining = freeDeliveryFrom - result.Progress
	return result
}

package main

import (
	"slices"
	"testing"
)

func TestCalculateCart(t *testing.T) {
	tests := []struct {
		name                                    string
		items                                   []cartItem
		fee                                     int64
		subtotal, delivery, remaining, discount int64
		lines                                   []int64
	}{
		{"empty", nil, 500, 0, 0, 10_000, 0, nil},
		{"paid delivery", []cartItem{{price: 9990, quantity: 1, oldPrice: 12990}}, 500, 9990, 500, 10, 3000, []int64{9990}},
		{"pickup", []cartItem{{price: 9990, quantity: 1, oldPrice: 12990}}, 0, 9990, 0, 10, 3000, []int64{9990}},
		{"exact threshold", []cartItem{{price: 4000, quantity: 2}, {price: 2000, quantity: 1}}, 500, 10_000, 0, 0, 0, []int64{8000, 2000}},
		{"above threshold", []cartItem{{price: 9990, quantity: 2, oldPrice: 12990}}, 500, 19_980, 0, 0, 6000, []int64{19_980}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got := calculateCart(test.items, test.fee, "")
			if got.Subtotal != test.subtotal || got.Delivery != test.delivery ||
				got.Discount != test.discount || got.Remaining != test.remaining || got.Total != test.subtotal+test.delivery ||
				got.Progress != freeDeliveryFrom-test.remaining || !slices.Equal(got.LineTotals, test.lines) {
				t.Fatalf("unexpected totals: %+v", got)
			}
		})
	}
}

func TestPromoCode(t *testing.T) {
	items := []cartItem{{price: 9990, quantity: 1, oldPrice: 12990}}
	valid := calculateCart(items, 500, " game5 ")
	if !valid.PromoApplied || valid.PromoDiscount != 499 || valid.Total != 9991 || valid.Delivery != 500 {
		t.Fatalf("wrong total with promo: %+v", valid)
	}
	invalid := calculateCart(items, 500, "GAME50")
	if invalid.PromoApplied || invalid.PromoDiscount != 0 || invalid.Total != 10490 {
		t.Fatalf("unknown code changed total: %+v", invalid)
	}
}

package main

import (
	"slices"
	"testing"
)

func TestCalculateCart(t *testing.T) {
	tests := []struct {
		name                          string
		items                         []cartItem
		fee                           int64
		subtotal, delivery, remaining int64
		lines                         []int64
	}{
		{"empty", nil, 500, 0, 0, 10_000, nil},
		{"paid delivery", []cartItem{{9990, 1}}, 500, 9990, 500, 10, []int64{9990}},
		{"pickup", []cartItem{{9990, 1}}, 0, 9990, 0, 10, []int64{9990}},
		{"exact threshold", []cartItem{{4000, 2}, {2000, 1}}, 500, 10_000, 0, 0, []int64{8000, 2000}},
		{"above threshold", []cartItem{{9990, 2}}, 500, 19_980, 0, 0, []int64{19_980}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got := calculateCart(test.items, test.fee)
			if got.subtotal != test.subtotal || got.delivery != test.delivery ||
				got.remaining != test.remaining || got.total != test.subtotal+test.delivery ||
				got.progress != freeDeliveryFrom-test.remaining || !slices.Equal(got.lineTotals, test.lines) {
				t.Fatalf("unexpected totals: %+v", got)
			}
		})
	}
}

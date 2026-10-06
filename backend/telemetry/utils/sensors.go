package utils

import (
	"math"
	"math/rand/v2"
)

// Returns a random temperature in rage of lo and hi, rounded to 0.1 decimals
func RandomTemp(lo, hi float64) float64 {
	t := lo + rand.Float64()*(hi-lo)
	return math.Round(t*10) / 10
}

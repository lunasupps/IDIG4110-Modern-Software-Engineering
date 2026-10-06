package utils

import (
	"context"
	"math/rand/v2"
	"telemetry/structs"
	"time"
)

// Returns a random duration within the range [lo, hi].
func RandomDuration(lo, hi time.Duration) time.Duration {
	if hi <= lo {
		return lo
	}
	return lo + time.Duration(rand.Int64N(int64(hi-lo)))
}

// Flips a bool device at random intervals
func RunEvent(ctx context.Context, d *structs.Device, minWait, maxWait time.Duration, out chan<- structs.Reading) {
	for {
		select {
		case <-ctx.Done():
			return
		case <-time.After(RandomDuration(minWait, maxWait)):
		}

		d.MU.Lock()
		current, ok := d.Value.(bool)
		if !ok {
			d.MU.Unlock()
			return
		}
		next := !current
		d.Value = next
		d.MU.Unlock()

		reading := structs.Reading{DeviceID: d.ID, Kind: structs.KindEvent, Value: next, PowerKW: d.PowerKW, Timestamp: time.Now()}
		select {
		case out <- reading:
		case <-ctx.Done():
			return
		}
	}
}

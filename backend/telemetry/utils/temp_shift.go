package utils

import (
	"context"
	"math"
	"telemetry/structs"
	"time"
)

// returns next value when stepping from current value towards target value, if next value is the target, it returns the target
func moveToward(current, target, step float64) float64 {
	diff := target - current
	if math.Abs(diff) <= step {
		return target
	}
	if diff > 0 {
		return current + step
	}
	return current - step
}

// Incrementally moves device value towards the most recent target at a pace of 1 step per interval, sending a reading on every change.
func RunTemperature(ctx context.Context, d *structs.Device, step float64, interval time.Duration, targets <-chan float64, out chan<- structs.Reading) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()

	d.MU.Lock()
	target, ok := d.Value.(float64)
	d.MU.Unlock()

	if !ok {
		return
	}
	for {
		select {
		case <-ctx.Done():
			return
		case t, ok := <-targets:
			if !ok {
				targets = nil
				continue
			}
			target = t
		case <-ticker.C:
			d.MU.Lock()
			current, _ := d.Value.(float64)
			if current == target {
				d.MU.Unlock()
				continue
			}
			next := moveToward(current, target, step)
			d.Value = next
			d.MU.Unlock()

			reading := structs.Reading{DeviceID: d.ID, Kind: structs.KindTemperature, Value: next, PowerKW: d.PowerKW, Timestamp: time.Now()}
			select {
			case out <- reading:
			case <-ctx.Done():
				return
			}
		}
	}
}

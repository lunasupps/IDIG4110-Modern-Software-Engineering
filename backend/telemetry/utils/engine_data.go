package utils

import (
	"telemetry/structs"
	"time"
)

// ChangeState updates or transitions the mutable value of a device towards endValue.
// It supports int and float64 values (incrementing over time at one-second intervals until reaching the target)
// as well as bool values (immediate assignment).
func ChangeState(mutable *structs.Device, endValue any) {

	mutable.MU.Lock()
	defer mutable.MU.Unlock()

	switch v := mutable.Value.(type) {
	case int:
		target, ok := endValue.(int)
		if !ok {
			return
		}
		ticker := time.NewTicker(1 * time.Second)
		defer ticker.Stop()
		for range ticker.C {
			v++
			mutable.Value = v
			if v >= target {
				break
			}
		}

	case float64:
		target, ok := endValue.(float64)
		if !ok {
			return
		}
		ticker := time.NewTicker(1 * time.Second)
		defer ticker.Stop()

		for range ticker.C {
			v += 0.5
			mutable.Value = v
			if v >= target {
				break
			}
		}

	case bool:
		target, ok := endValue.(bool)
		if !ok {
			return
		}
		mutable.Value = target
	}
}

package engine

import (
	"telemetry/structs"
	"telemetry/utils"
	"time"
)

// EventConfig controls how often event devices change state.
type EventConfig struct {
	MinWait, MaxWait time.Duration
}

// StartEvents launches a generator goroutine for every event device.
// Call it before Stop; it can be used alongside Start.
func (e *Engine) StartEvents(devices []*structs.Device, cfg EventConfig) {
	for _, d := range devices {
		e.wg.Add(1)
		go func() {
			defer e.wg.Done()
			utils.RunEvent(e.ctx, d, cfg.MinWait, cfg.MaxWait, e.out)
		}()
	}
}

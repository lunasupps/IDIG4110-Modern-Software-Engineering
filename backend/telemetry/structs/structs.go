// Package structs defines core data structures representing devices and telemetry state.
package structs

import (
	"fmt"
	"sync"
)

// ID holds a thread-safe counter for generating unique device identifiers.
type ID struct {
	MU     sync.Mutex
	LastID int
}

// Device represents an individual telemetry device with a mutex for thread safety,
// a unique identifier, and a dynamic value.
type Device struct {
	MU      sync.Mutex
	ID      int
	Value   any
	PowerKW float64
}

// String implements the fmt.Stringer interface for custom formatting.
func (d *Device) String() string {
	d.MU.Lock()
	defer d.MU.Unlock()
	return fmt.Sprintf("{ID: %d, Value: %v, PowerKW: %.3f}", d.ID, d.Value, d.PowerKW)
}

// LiveDevices holds a collection of live metric devices.
type LiveDevices struct {
	Devices []*Device
}

// EventDevices holds a collection of event-based devices.
type EventDevices struct {
	Devices []*Device
}

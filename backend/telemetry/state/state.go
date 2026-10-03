// Package state provides package-level global state storage for telemetry devices and counters.
package state

import "telemetry/structs"

var (
	// ID holds the shared identifier state used for device ID generation.
	ID = &structs.ID{}
	// LiveDevices holds the active collection of live metric devices.
	LiveDevices = &structs.LiveDevices{}
	// EventDevices holds the active collection of event-based devices.
	EventDevices = &structs.EventDevices{}
)

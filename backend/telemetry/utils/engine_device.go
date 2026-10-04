// Package utils provides utility functions and engines for managing device lifecycle and state manipulation.
package utils

import (
	"telemetry/state"
	"telemetry/structs"
)

// generateID generates a unique, sequentially incremented identifier in a thread-safe manner.
func generateID() int {
	state.ID.MU.Lock()
	defer state.ID.MU.Unlock()
	state.ID.LastID++
	return state.ID.LastID
}

// CreateDevices initializes and populates the global LiveDevices and EventDevices with the specified count of devices.
func CreateDevices(count int) {
	state.LiveDevices.Devices = make([]*structs.Device, 0, count)
	state.EventDevices.Devices = make([]*structs.Device, 0, count)

	for range count {
		state.LiveDevices.Devices = append(state.LiveDevices.Devices, &structs.Device{
			ID:    generateID(),
			Value: 0.0,
		})
		state.EventDevices.Devices = append(state.EventDevices.Devices, &structs.Device{
			ID:    generateID(),
			Value: false,
		})
	}
}

// GetLiveDevices returns the slice of all live devices from the global state.
func GetLiveDevices() []*structs.Device {
	return state.LiveDevices.Devices
}

// GetEventDevices returns the slice of all event devices from the global state.
func GetEventDevices() []*structs.Device {
	return state.EventDevices.Devices
}

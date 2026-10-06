// Package utils provides utility functions and engines for managing device lifecycle and state manipulation.
package utils

import (
	"math"
	"math/rand/v2"
	"telemetry/state"
	"telemetry/structs"
)

// Power draw ranges
const (
	liveMinKW  = 0.2
	liveMaxKW  = 2.5
	eventMinKW = 0.001
	eventMaxKW = 0.005
)

func RandomPower(lo, hi float64) float64 {
	p := lo + rand.Float64()*(hi-lo)
	return math.Round(p*1000) / 1000
}

// generateID generates a unique, sequentially incremented identifier in a thread-safe manner.
func generateID() int {
	state.ID.MU.Lock()
	defer state.ID.MU.Unlock()
	state.ID.LastID++
	return state.ID.LastID
}

// CreateDevices initializes and populates the global LiveDevices and EventDevices with the specified count of devices.
func CreateAllDevices(count int) {
	state.LiveDevices.Devices = make([]*structs.Device, 0, count)
	state.EventDevices.Devices = make([]*structs.Device, 0, count)
	CreateTemperatureSensors(count, 0.0, 0.0)
	CreateEventSensors(count)
}

// Creates count amount of sensors with an initial state randomized between minTemp & maxTemp
func CreateTemperatureSensors(count int, minTemp, maxTemp float64) []*structs.Device {
	sensors := make([]*structs.Device, 0, count)
	for range count {
		sensors = append(sensors, &structs.Device{
			ID:      generateID(),
			Value:   RandomTemp(minTemp, maxTemp),
			PowerKW: RandomPower(liveMinKW, liveMaxKW),
		})
	}
	state.LiveDevices.Devices = append(state.LiveDevices.Devices, sensors...)
	return sensors
}

// Creates count boolean sensors (initially false), registers them as event devices, and returns them.
func CreateEventSensors(count int) []*structs.Device {
	sensors := make([]*structs.Device, 0, count)
	for range count {
		sensors = append(sensors, &structs.Device{
			ID:      generateID(),
			Value:   false,
			PowerKW: RandomPower(eventMinKW, eventMaxKW),
		})
	}
	state.EventDevices.Devices = append(state.EventDevices.Devices, sensors...)
	return sensors
}

// GetLiveDevices returns the slice of all live devices from the global state.
func GetLiveDevices() []*structs.Device {
	return state.LiveDevices.Devices
}

// GetEventDevices returns the slice of all event devices from the global state.
func GetEventDevices() []*structs.Device {
	return state.EventDevices.Devices
}

package utils

import (
	"math"
	"math/rand/v2"
	"telemetry/state"
	"telemetry/structs"
)

// Returns a random temperature in rage of lo and hi, rounded to 0.1 decimals
func RandomTemp(lo, hi float64) float64 {
	t := lo + rand.Float64()*(hi-lo)
	return math.Round(t*10) / 10
}

// Creates count amount of sensors with an initial state randomized between minTemp & maxTemp
func CreateTemperatureSensors(count int, minTemp, maxTemp float64) []*structs.Device {
	sensors := make([]*structs.Device, 0, count)
	for range count {
		sensors = append(sensors, &structs.Device{
			ID:    generateID(),
			Value: RandomTemp(minTemp, maxTemp),
		})
	}
	state.LiveDevices.Devices = append(state.LiveDevices.Devices, sensors...)
	return sensors
}

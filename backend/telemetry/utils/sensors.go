package utils

import (
	"math"
	"math/rand/v2"
	"telemetry/state"
	"telemetry/structs"
)

func RandomTemp(lo, hi float64) float64 {
	t := lo + rand.Float64()*(hi-lo)
	return math.Round(t*10) / 10
}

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

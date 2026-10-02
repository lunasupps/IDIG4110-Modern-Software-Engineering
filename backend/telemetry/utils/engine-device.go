package utils

import (
	"telemetry/state"
	"telemetry/structs"
)

func generateID() int {
	state.LastId++
	return state.LastId
}

func CreateDevices(count int) {
	for range count {
		state.LiveDevices.Devices = append(state.LiveDevices.Devices, structs.DeviceLive{
			ID:    generateID(),
			Value: 0.0,
		})
		state.EventDevices.Devices = append(state.EventDevices.Devices, structs.DeviceEvent{
			ID:    generateID(),
			Value: false,
		})
	}
}

func GetLiveDevices() []structs.DeviceLive {
	return state.LiveDevices.Devices
}

func GetEventDevices() []structs.DeviceEvent {
	return state.EventDevices.Devices
}

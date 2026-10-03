// Package main demonstrates device creation and state manipulation for the telemetry service.
package main

import (
	"fmt"
	"telemetry/utils"
)

func main() {
	utils.CreateDevices(10)
	liveDevices := utils.GetLiveDevices()
	eventDevices := utils.GetEventDevices()

	fmt.Printf("Live Devices: %v\n", liveDevices)
	fmt.Printf("Event Devices: %v\n", eventDevices)

	if len(liveDevices) > 0 {
		utils.ChangeState(liveDevices[0], 5.0)
	}
	if len(eventDevices) > 0 {
		utils.ChangeState(eventDevices[0], true)
	}

	fmt.Printf("Live Devices after change: %v\n", liveDevices)
	fmt.Printf("Event Devices after change: %v\n", eventDevices)
}

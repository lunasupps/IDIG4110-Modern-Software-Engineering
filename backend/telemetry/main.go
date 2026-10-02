package main

import (
	"fmt"
	"telemetry/utils"
)

func main() {
	utils.CreateDevices(10)
	fmt.Printf("Live Devices: %v\n", utils.GetLiveDevices())
	fmt.Printf("Event Devices: %v\n", utils.GetEventDevices())
}

// Package main demonstrates device creation and state manipulation for the telemetry service.
package main

import (
	"context"
	"fmt"
	"telemetry/structs"
	"telemetry/utils"
	"time"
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

	sensor := utils.GetLiveDevices()[0]

	sensor.Value = 21.0
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()

	out := make(chan structs.Reading)
	targets := make(chan float64)

	go utils.RunTemperature(ctx, sensor, 0.5, time.Second, targets, out)

	go func() {
		targets <- 24.0
		time.Sleep(8 * time.Second)
		targets <- 20.0
	}()

	for {
		select {
		case r := <-out:
			fmt.Printf("sensor %d: %.1f°C at %s\n", r.DeviceID, r.Value, r.Timestamp.Format("15:04:05"))
		case <-ctx.Done():
			return
		}
	}
}

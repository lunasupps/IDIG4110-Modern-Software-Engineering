// Package main demonstrates device creation and state manipulation for the telemetry service.
package main

import (
	"fmt"
	"telemetry/engine"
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
		start := liveDevices[0].Value.(float64)
		utils.ChangeState(liveDevices[0], start+5.0)
	}
	if len(eventDevices) > 0 {
		utils.ChangeState(eventDevices[0], true)
	}

	fmt.Printf("Live Devices after change: %v\n", liveDevices)
	fmt.Printf("Event Devices after change: %v\n", eventDevices)

	sensors := utils.GetLiveDevices()

	for _, d := range sensors {
		d.Value = 21.0
	}
	eng := engine.New()
	eng.Start(sensors, 0.5, time.Second)

	go func() {
		eng.SetTarget(sensors[0].ID, 24.0)
		eng.SetTarget(sensors[1].ID, 18.0)
		time.Sleep(8 * time.Second)
		eng.SetTarget(sensors[0].ID, 20.0)
		time.Sleep(8 * time.Second)
		eng.Stop()
	}()
	for r := range eng.Readings() {
		fmt.Printf("sensor %d: %.1f°C at %s\n", r.DeviceID, r.Value, r.Timestamp.Format("15:04:05"))
	}
	fmt.Println("engine stopped")
}

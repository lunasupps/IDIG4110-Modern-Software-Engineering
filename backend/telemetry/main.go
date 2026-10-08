// Package main demonstrates device creation and state manipulation for the telemetry service.
package main

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
	"telemetry/engine"
	"telemetry/utils"
	"time"
)

func main() {
	utils.CreateAllDevices(10)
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

	sensors := utils.CreateTemperatureSensors(1, 18, 24)
	doors := utils.CreateEventSensors(3)

	eng := engine.New()
	eng.Start(sensors, 0.5, time.Second)
	eng.RandomizeTargets(engine.RandomConfig{
		MinTemp: 16, MaxTemp: 26,
		MinWait: 5 * time.Second, MaxWait: 15 * time.Second,
	})
	eng.StartEvents(doors, engine.EventConfig{
		MinWait: 3 * time.Second, MaxWait: 12 * time.Second,
	})

	go func() {
		time.Sleep(60 * time.Second)
		eng.Stop()
	}()

	enc := json.NewEncoder(os.Stdout)
	for r := range eng.Readings() {
		if err := enc.Encode(r); err != nil {
			log.Println("encode error:", err)
		}
	}
	fmt.Println("engine stopped")
}

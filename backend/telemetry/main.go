// Package main demonstrates device creation and state manipulation for the telemetry service,
// streaming mock telemetry readings over Mosquitto MQTT.
package main

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"telemetry/engine"
	"telemetry/utils"
	"time"

	mqtt "github.com/eclipse/paho.mqtt.golang"
)

func main() {
	brokerURL := os.Getenv("MQTT_BROKER_URL")
	if brokerURL == "" {
		brokerURL = "tcp://localhost:1883"
	}

	opts := mqtt.NewClientOptions()
	opts.AddBroker(brokerURL)
	opts.SetClientID("go-telemetry-engine")
	opts.SetAutoReconnect(true)
	opts.SetConnectRetry(true)
	opts.SetConnectRetryInterval(2 * time.Second)

	client := mqtt.NewClient(opts)
	mqttConnected := false
	if token := client.Connect(); token.Wait() && token.Error() == nil {
		fmt.Printf("Telemetry: Connected to Mosquitto MQTT broker at %s\n", brokerURL)
		mqttConnected = true
	} else {
		log.Printf("Telemetry: MQTT connection notice (will print to stdout and retry broker): %v\n", token.Error())
	}

	utils.CreateAllDevices(10)
	liveDevices := utils.GetLiveDevices()
	eventDevices := utils.GetEventDevices()

	fmt.Printf("Live Devices: %d\n", len(liveDevices))
	fmt.Printf("Event Devices: %d\n", len(eventDevices))

	sensors := utils.CreateTemperatureSensors(5, 18, 24)
	doors := utils.CreateEventSensors(5)

	eng := engine.New()
	eng.Start(sensors, 0.5, 2*time.Second)
	eng.RandomizeTargets(engine.RandomConfig{
		MinTemp: 16, MaxTemp: 26,
		MinWait: 4 * time.Second, MaxWait: 10 * time.Second,
	})
	eng.StartEvents(doors, engine.EventConfig{
		MinWait: 3 * time.Second, MaxWait: 8 * time.Second,
	})

	// Handle graceful shutdown
	stopChan := make(chan os.Signal, 1)
	signal.Notify(stopChan, os.Interrupt, syscall.SIGTERM)

	go func() {
		<-stopChan
		fmt.Println("\nStopping telemetry engine...")
		eng.Stop()
		if mqttConnected && client.IsConnected() {
			client.Disconnect(250)
		}
		os.Exit(0)
	}()

	enc := json.NewEncoder(os.Stdout)
	for r := range eng.Readings() {
		data, err := json.Marshal(r)
		if err != nil {
			log.Println("marshal error:", err)
			continue
		}

		// Print to stdout
		if err := enc.Encode(r); err != nil {
			log.Println("encode error:", err)
		}

		// Publish to Mosquitto MQTT if connected
		if client.IsConnected() {
			topic := fmt.Sprintf("home/sensors/%d", r.DeviceID)
			token := client.Publish(topic, 0, false, data)
			token.Wait()
		}
	}

	fmt.Println("engine stopped")
}

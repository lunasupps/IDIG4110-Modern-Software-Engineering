package structs

import "time"

type Kind string

const (
	KindTemperature Kind = "temperature"
	KindEvent       Kind = "event"
)

//Struct for the reading from a given sensor with timestamp
type Reading struct {
	DeviceID  int       `json:"device_id"`
	Kind      Kind      `json:"kind"`
	Value     any       `json:"value"`
	PowerKW   float64   `json:"power_kw"`
	Timestamp time.Time `json:"timestamp"`
}

package structs

import "time"

//Struct for the reading from a given sensor with timestamp
type Reading struct {
	DeviceID  int
	Value     any
	PowerKW   float64
	Timestamp time.Time
}

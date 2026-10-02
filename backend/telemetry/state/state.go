package state

import "telemetry/structs"

type LiveData struct {
	Devices []structs.DeviceLive
}

type EventData struct {
	Devices []structs.DeviceEvent
}

var LastId int

var LiveDevices LiveData
var EventDevices EventData

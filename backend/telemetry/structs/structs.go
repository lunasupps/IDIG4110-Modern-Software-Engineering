package structs

type DeviceLive struct {
	ID    int
	Value float32
}

type DeviceEvent struct {
	ID    int
	Value bool
}

type LiveData struct {
	Devices []DeviceLive
}

type EventData struct {
	Devices []DeviceEvent
}

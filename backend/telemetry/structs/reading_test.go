package structs

import (
	"encoding/json"
	"testing"
	"time"
)

func TestReadingJSON(t *testing.T) {
	ts := time.Date(2026, 10, 6, 12, 0, 0, 0, time.UTC)

	tests := []struct {
		name string
		r    Reading
		want string
	}{
		{
			"temperature",
			Reading{DeviceID: 3, Kind: KindTemperature, Value: 21.5, PowerKW: 1.25, Timestamp: ts},
			`{"device_id":3,"kind":"temperature","value":21.5,"power_kw":1.25,"timestamp":"2026-10-06T12:00:00Z"}`,
		},
		{
			"event",
			Reading{DeviceID: 11, Kind: KindEvent, Value: true, PowerKW: 0.003, Timestamp: ts},
			`{"device_id":11,"kind":"event","value":true,"power_kw":0.003,"timestamp":"2026-10-06T12:00:00Z"}`,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got, err := json.Marshal(tc.r)
			if err != nil {
				t.Fatal(err)
			}
			if string(got) != tc.want {
				t.Errorf("got  %s\nwant %s", got, tc.want)
			}
		})
	}
}

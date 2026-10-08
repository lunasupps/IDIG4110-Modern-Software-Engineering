package utils

import (
	"testing"
)

func TestCreateDevices(t *testing.T) {
	CreateAllDevices(5)

	live := GetLiveDevices()
	event := GetEventDevices()

	if len(live) != 5 {
		t.Fatalf("expected 5 live devices, got %d", len(live))
	}
	if len(event) != 5 {
		t.Fatalf("expected 5 event devices, got %d", len(event))
	}

	if live[0].Value != 0.0 {
		t.Errorf("expected initial live device value 0.0, got %v", live[0].Value)
	}
	if event[0].Value != false {
		t.Errorf("expected initial event device value false, got %v", event[0].Value)
	}
}

func TestChangeStateBool(t *testing.T) {
	CreateAllDevices(1)
	events := GetEventDevices()
	if len(events) == 0 {
		t.Fatal("expected at least 1 event device")
	}

	ChangeState(events[0], true)
	if events[0].Value != true {
		t.Errorf("expected event device value true, got %v", events[0].Value)
	}
}

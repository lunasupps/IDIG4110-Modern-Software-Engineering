package engine

import (
	"telemetry/structs"
	"testing"
	"time"
)

func newSensors() []*structs.Device {
	return []*structs.Device{
		{ID: 1, Value: 20.0},
		{ID: 2, Value: 20.0},
	}
}

func TestTargetUnknownDevice(t *testing.T) {
	e := New()
	e.Start(newSensors(), 0.5, 5*time.Millisecond)
	defer e.Stop()

	if err := e.SetTarget(999, 22.0); err == nil {
		t.Fatalf("Expected error for unknown ID")
	}
}

func TestEngineReachTargetStop(t *testing.T) {
	e := New()
	e.Start(newSensors(), 0.5, 5*time.Millisecond)

	if err := e.SetTarget(1, 21.0); err != nil {
		t.Fatal(err)
	}

	timeout := time.After(2 * time.Second)
	reached := false

	for !reached {
		select {
		case r := <-e.Readings():
			if r.DeviceID == 2 {
				t.Fatalf("Sensor 2 had no target change but produced %v", r.Value)
			}
			reached = r.Value == 21.0
		case <-timeout:
			t.Fatalf("Sensor 1 never reached target")
		}
	}
	closed := make(chan struct{})
	go func() {
		for range e.Readings() {
		}
		close(closed)
	}()
	e.Stop()

	select {
	case <-closed:
	case <-time.After(time.Second):
		t.Fatalf("Readings was not closed after stop was called")
	}
}

func TestRandomizeTargetsProducesReadings(t *testing.T) {
	e := New()
	e.Start(newSensors(), 0.5, 5*time.Millisecond)

	e.RandomizeTargets(RandomConfig{
		MinTemp: 22, MaxTemp: 22,
		MinWait: 10 * time.Millisecond, MaxWait: 20 * time.Millisecond,
	})
	defer e.Stop()

	seen := map[int]bool{}
	timeout := time.After(2 * time.Second)
	for len(seen) < 2 {
		select {
		case r := <-e.Readings():
			if r.Value == 22.0 {
				seen[r.DeviceID] = true
			}
		case <-timeout:
			t.Fatalf("Only sensors %v reached random target", seen)
		}
	}
}

func TestStartEventsOutputBools(t *testing.T) {
	devices := []*structs.Device{
		{ID: 10, Value: false},
		{ID: 11, Value: false},
	}
	e := New()
	e.StartEvents(devices, EventConfig{MinWait: time.Millisecond, MaxWait: 5 * time.Millisecond})
	defer e.Stop()

	seen := map[int]bool{}
	timeout := time.After(2 * time.Second)
	for len(seen) < 2 {
		select {
		case r := <-e.Readings():
			if _, ok := r.Value.(bool); !ok {
				t.Fatalf("Expected bool, got %T", r.Value)
			}
			seen[r.DeviceID] = true
		case <-timeout:
			t.Fatalf("Only devices %v produced events", seen)
		}
	}
}

func TestStopSafeToCallTwice(t *testing.T) {
	e := New()
	e.Start(newSensors(), 0.5, 5*time.Millisecond)
	e.Stop()
	e.Stop()
}

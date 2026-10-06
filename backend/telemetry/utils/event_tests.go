package utils

import (
	"context"
	"telemetry/state"
	"telemetry/structs"
	"testing"
	"time"
)

func TestRunEventToggles(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	d := &structs.Device{ID: 1, Value: false}
	out := make(chan structs.Reading)

	go RunEvent(ctx, d, time.Millisecond, 5*time.Millisecond, out)

	for _, want := range []bool{true, false, true} {
		select {
		case r := <-out:
			if r.Value != want {
				t.Fatalf("Got %v, expected %v", r.Value, want)
			}
		case <-ctx.Done():
			t.Fatalf("Timed out waiting for reading")
		}
	}
}
func TestRunEventIgnoresNonBool(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	done := make(chan struct{})
	go func() {
		RunEvent(ctx, &structs.Device{ID: 1, Value: 21.0}, time.Millisecond, 2*time.Millisecond, make(chan<- structs.Reading))
		close(done)
	}()

	select {
	case <-done:
	case <-time.After(time.Second):
		t.Fatalf("RunEvent should return immediately for non-bool devide")
	}
}

func TestRandomDurationBounds(t *testing.T) {
	for range 1000 {
		d := RandomDuration(time.Second, 2*time.Second)

		if d < time.Second || d > 2*time.Second {
			t.Fatalf("Out of range: %v", d)
		}
	}
	if got := RandomDuration(time.Second, time.Second); got != time.Second {
		t.Fatalf("Equal bounds should return bound, got %v", got)
	}
}

func TestCreateEventSensorsPowerIsSmall(t *testing.T) {
	state.EventDevices.Devices = nil
	for _, d := range CreateEventSensors(100) {
		if d.PowerKW < eventMinKW || d.PowerKW > eventMaxKW {
			t.Fatalf("event PowerKW %v outside [%v, %v]", d.PowerKW, eventMinKW, eventMaxKW)
		}
	}
}

func TestRunEventReportsPower(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	d := &structs.Device{ID: 1, Value: false, PowerKW: 0.003}
	out := make(chan structs.Reading)
	go RunEvent(ctx, d, time.Millisecond, 5*time.Millisecond, out)

	select {
	case r := <-out:
		if r.PowerKW != 0.003 {
			t.Fatalf("PowerKW = %v, want 0.003", r.PowerKW)
		}
		if r.Kind != structs.KindEvent {
			t.Fatalf("Kind = %q, want %q", r.Kind, structs.KindEvent)
		}
	case <-ctx.Done():
		t.Fatal("timed out waiting for reading")
	}
}

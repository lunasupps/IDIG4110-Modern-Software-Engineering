package utils

import (
	"context"
	"telemetry/state"
	"telemetry/structs"
	"testing"
	"time"
)

func TestMoveToward(t *testing.T) {
	tests := []struct {
		name                        string
		current, target, step, want float64
	}{
		{"Steps up", 21, 24, 0.5, 21.5},
		{"Steps down", 21, 18, 0.5, 20.5},
		{"Doesn't overshoot upwards", 29.7, 30, 0.5, 30},
		{"Doesn't overshoot downwards", 20.2, 20, 0.5, 20},
		{"Already at target", 25, 25, 0.5, 25},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := moveToward(tc.current, tc.target, tc.step)
			if got != tc.want {
				t.Errorf("moveToward(%v, %v, %v) = %v, expected %v", tc.current, tc.target, tc.step, got, tc.want)
			}
		})
	}
}
func TestRandomTempStaysInRange(t *testing.T) {
	for range 1000 {
		if v := RandomTemp(18, 24); v < 18 || v > 24 {
			t.Fatalf("RandomTemp out of range: %v", v)
		}
	}
}
func TestRunTempRampsToTargetAndGoesIdle(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	d := &structs.Device{ID: 1, Value: 21.0}
	target := make(chan float64)
	out := make(chan structs.Reading)

	go RunTemperature(ctx, d, 0.5, 5*time.Millisecond, target, out)
	target <- 22

	for _, want := range []float64{21.5, 22.0} {
		select {
		case r := <-out:
			if r.Value != want {
				t.Fatalf("Got %v, expected %v", r.Value, want)
			}
		case <-ctx.Done():
			t.Fatalf("Timed out waiting for reading")
		}
	}

	select {
	case r := <-out:
		t.Fatalf("Unexpected reading after reaching target: %v", r.Value)
	case <-time.After(50 * time.Millisecond):
	}
}

func TestRunTempCoolsDown(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	d := &structs.Device{ID: 1, Value: 21.0}
	target := make(chan float64)
	out := make(chan structs.Reading)

	go RunTemperature(ctx, d, 0.5, 5*time.Millisecond, target, out)
	target <- 20

	for _, want := range []float64{20.5, 20.0} {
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

func TestRunTempCancel(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})

	go func() {
		RunTemperature(ctx, &structs.Device{ID: 1, Value: 21}, 0.5, time.Millisecond, make(chan float64), make(chan structs.Reading))
		close(done)
	}()

	cancel()
	select {
	case <-done:
	case <-time.After(time.Second):
		t.Fatalf("RunTemp id not return after cancel")
	}
}
func TestRunTemperatureReportsPower(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	d := &structs.Device{ID: 1, Value: 21.0, PowerKW: 1.5}
	targets := make(chan float64)
	out := make(chan structs.Reading)

	go RunTemperature(ctx, d, 0.5, 5*time.Millisecond, targets, out)
	targets <- 22.0

	select {
	case r := <-out:
		if r.PowerKW != 1.5 {
			t.Fatalf("PowerKW = %v, want 1.5", r.PowerKW)
		}
		if r.Kind != structs.KindTemperature {
			t.Fatalf("Kind = %q, want %q", r.Kind, structs.KindTemperature)
		}
	case <-ctx.Done():
		t.Fatal("timed out waiting for reading")
	}
}

func TestCreateTemperatureSensorsPowerRange(t *testing.T) {
	state.LiveDevices.Devices = nil // start from a clean global state
	for _, d := range CreateTemperatureSensors(100, 18, 24) {
		if d.PowerKW < liveMinKW || d.PowerKW > liveMaxKW {
			t.Fatalf("live PowerKW %v outside [%v, %v]", d.PowerKW, liveMinKW, liveMaxKW)
		}
	}
}

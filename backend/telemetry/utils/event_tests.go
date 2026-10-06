package utils

import (
	"context"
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

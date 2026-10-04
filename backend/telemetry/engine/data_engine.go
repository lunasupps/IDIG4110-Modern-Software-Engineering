package engine

import (
	"context"
	"fmt"
	"math/rand/v2"
	"sync"
	"telemetry/structs"
	"telemetry/utils"
	"time"
)

// Runs one generator per device and exposes their output
type TempEngine struct {
	ctx     context.Context
	cancel  context.CancelFunc
	wg      sync.WaitGroup
	out     chan structs.Reading
	targets map[int]chan float64 //Device IDs
}

// Config struct for randomization of temperature targets
type RandomConfig struct {
	MinTemp, MaxTemp float64
	MinWait, MaxWait time.Duration
}

// Creates an engine
func New() *TempEngine {
	ctx, cancel := context.WithCancel(context.Background())
	return &TempEngine{
		ctx:     ctx,
		cancel:  cancel,
		out:     make(chan structs.Reading),
		targets: make(map[int]chan float64),
	}
}

// Launches a generator for every device
func (e *TempEngine) Start(devices []*structs.Device, step float64, interval time.Duration) {
	for _, d := range devices {
		ch := make(chan float64)
		e.targets[d.ID] = ch

		e.wg.Add(1)
		go func() {
			defer e.wg.Done()
			utils.RunTemperature(e.ctx, d, step, interval, ch, e.out)
		}()
	}
	//Once every generator has exited, close the output so consumers can finish.
	go func() {
		e.wg.Wait()
		close(e.out)
	}()
}

// Tells the device with the given ID to move toward temp.
func (e *TempEngine) SetTarget(id int, temp float64) error {
	ch, ok := e.targets[id]
	if !ok {
		return fmt.Errorf("Unknown device ID: %d", id)
	}
	select {
	case ch <- temp:
		return nil
	case <-e.ctx.Done():
		return e.ctx.Err()
	}
}

// Gives every sensor a random target at random intervals until engine stops
func (e *TempEngine) RandomizeTargets(cfg RandomConfig) {
	for id := range e.targets {
		e.wg.Add(1)
		go func() {
			defer e.wg.Done()
			for {
				temp := utils.RandomTemp(cfg.MinTemp, cfg.MaxTemp)
				if err := e.SetTarget(id, temp); err != nil {
					return
				}
				wait := cfg.MinWait
				if cfg.MaxWait > cfg.MinWait {
					wait += time.Duration(rand.Int64N(int64(cfg.MaxWait - cfg.MinWait)))
				}
				select {
				case <-time.After(wait):
				case <-e.ctx.Done():
					return
				}
			}
		}()
	}
}

// Returns stream of produced readings
func (e *TempEngine) Readings() <-chan structs.Reading {
	return e.out
}

// Stop cancels all generators and waits for them to finish
func (e *TempEngine) Stop() {
	e.cancel()
	e.wg.Wait()
}

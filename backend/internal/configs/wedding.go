package configs

import (
	"time"
	_ "time/tzdata" // the distroless image ships no zoneinfo
)

var weddingZone = mustLoadLocation("Asia/Jerusalem")

// WeddingStart is when the wedding begins.
var WeddingStart = time.Date(2027, time.March, 9, 19, 30, 0, 0, weddingZone)

// RSVPCutoff is the moment guests stop editing their reply and may only cancel
// their attendance or remove their companion. Admins can still edit afterwards.
//
// Keep exactly one of these. Edit the code to change it.
var RSVPCutoff = WeddingStart.Add(-72 * time.Hour)

// var RSVPCutoff = time.Date(2027, time.March, 8, 0, 0, 0, 0, weddingZone) // start of March 8

func mustLoadLocation(name string) *time.Location {
	loc, err := time.LoadLocation(name)
	if err != nil {
		panic("load time zone " + name + ": " + err.Error())
	}
	return loc
}

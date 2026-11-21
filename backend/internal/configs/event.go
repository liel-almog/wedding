package configs

import (
	"encoding/json"
	"errors"
	"net/url"
	"strings"
	"time"
)

type localizedEvent struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Address     string `json:"address"`
}
type eventConfig struct {
	TimeZone      string         `json:"timeZone"`
	EN            localizedEvent `json:"en"`
	HE            localizedEvent `json:"he"`
	CalendarURL   string         `json:"calendarUrl"`
	DirectionsURL string         `json:"directionsUrl"`
}

// ValidateEvent ensures guest responses contain the event details needed by both locales.
func ValidateEvent(raw json.RawMessage) error {
	var e eventConfig
	if json.Unmarshal(raw, &e) != nil {
		return errors.New("invalid WEDDING_EVENT_JSON")
	}
	if _, err := time.LoadLocation(e.TimeZone); err != nil || e.TimeZone == "" {
		return errors.New("invalid event time zone")
	}
	for _, v := range []localizedEvent{e.EN, e.HE} {
		if strings.TrimSpace(v.Title) == "" || strings.TrimSpace(v.Description) == "" || strings.TrimSpace(v.Address) == "" {
			return errors.New("event content must include title, description and address in both languages")
		}
	}
	for _, v := range []string{e.CalendarURL, e.DirectionsURL} {
		u, err := url.Parse(v)
		if err != nil || u.Scheme != "https" || u.Host == "" || u.User != nil {
			return errors.New("event calendar and directions URLs must be HTTPS")
		}
	}
	return nil
}

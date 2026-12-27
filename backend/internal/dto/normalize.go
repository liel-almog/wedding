package dto

import (
	"strings"

	"github.com/nyaruka/phonenumbers/v2"
)

func trimSpace[T ~string](value *T) *T {
	if value == nil {
		return nil
	}

	trimmed := T(strings.TrimSpace(string(*value)))

	return &trimmed
}

func normalizePhoneNumber(value string) string {
	phone, err := phonenumbers.Parse(value, "")
	if err != nil {
		return value
	}

	return phonenumbers.Format(phone, phonenumbers.E164)
}

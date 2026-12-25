package dto

import "strings"

func trimSpace[T ~string](value *T) *T {
	if value == nil {
		return nil
	}

	trimmed := T(strings.TrimSpace(string(*value)))
	if trimmed == "" {
		return nil
	}

	return &trimmed
}

// to implement
func normalizePhoneNumber(value *string) (*string, error) {
	return nil, nil
}

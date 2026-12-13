package dto

import "strings"

func trimSpace[T ~string](value *T) {
	if value != nil {
		*value = T(strings.TrimSpace(string(*value)))
	}
}

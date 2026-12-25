package dto

import json "encoding/json/v2"

// Optional is a field of a partial update. A nil Value means the field was not
// sent. null leaves Value empty, the same as "", which means clear.
type Optional[T ~string] struct {
	Value *T
}

// UnmarshalJSON only runs for fields that are present in the body.
func (o *Optional[T]) UnmarshalJSON(data []byte) error {
	var value T
	o.Value = &value
	return json.Unmarshal(data, &value)
}

// ValidatorValue makes validation tags apply to the value.
func (o Optional[T]) ValidatorValue() any {
	return o.Value
}

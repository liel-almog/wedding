// Package optional handles the fields of a partial update.
package optional

import json "encoding/json/v2"

// Optional tells apart a field that was not sent (Set is false), one sent as null
// (Value is nil) and one sent with a value. A column is written only when Set,
// and a nil Value stores NULL.
//
// Its validation tags say whether null is allowed:
//   - "omitempty,..." for a nullable column.
//   - "omitnil,required,..." otherwise, where null is rejected.
type Optional[T any] struct {
	Set   bool
	Value *T
}

// UnmarshalJSON only runs for fields that are present in the body.
func (o *Optional[T]) UnmarshalJSON(data []byte) error {
	o.Set = true
	return json.Unmarshal(data, &o.Value)
}

// ValidatorValue makes validation tags apply to the value. A field that was not
// sent is a nil pointer. null is a plain zero value, which omitempty skips and
// required rejects. A sent value is a pointer, so false, 0 and "" are not taken
// for missing.
func (o Optional[T]) ValidatorValue() any {
	if o.Set && o.Value == nil {
		var zero T
		return zero
	}
	return o.Value
}

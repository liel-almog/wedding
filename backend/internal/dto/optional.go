package dto

import json "encoding/json/v2"

// patchField is a field of a partial update. It tells apart a field that was not
// sent (Set is false), one sent as null (Value is nil) and one sent with a value.
type patchField[T any] struct {
	Set   bool
	Value *T
}

// UnmarshalJSON only runs for fields that are present in the body.
func (f *patchField[T]) UnmarshalJSON(data []byte) error {
	f.Set = true
	return json.Unmarshal(data, &f.Value)
}

// Nullable is a field that null sets to NULL.
type Nullable[T any] struct{ patchField[T] }

// ValidatorValue makes validation tags apply to the value. With omitnil they are
// skipped both for null and for a field that was not sent.
func (f Nullable[T]) ValidatorValue() any {
	return f.Value
}

// NotNull is a field that rejects null. Its tags must start with
// "omitnil,required".
type NotNull[T any] struct{ patchField[T] }

// ValidatorValue returns a nil pointer for a field that was not sent, so omitnil
// skips it. For null it returns a plain zero value, which fails required. A sent
// value is returned as a pointer, so that false, 0 and "" pass required.
func (f NotNull[T]) ValidatorValue() any {
	if f.Set && f.Value == nil {
		var zero T
		return zero
	}
	return f.Value
}

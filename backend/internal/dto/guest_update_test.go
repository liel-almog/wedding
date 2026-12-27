package dto

import (
	json "encoding/json/v2"
	"fmt"
	"testing"

	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/modules/optional"
)

func decodeUpdate(t *testing.T, body string) (UpdateGuestRequest, error) {
	t.Helper()
	input := UpdateGuestRequest{ID: 1}
	if err := json.Unmarshal([]byte(body), &input, json.RejectUnknownMembers(true)); err != nil {
		return input, err
	}
	if err := input.Normalize(); err != nil {
		t.Fatal(err)
	}
	return input, configs.GetValidator().Struct(&input)
}

func show(set bool, value *string) string {
	switch {
	case !set:
		return "unchanged"
	case value == nil:
		return "null"
	}
	return "set:" + *value
}

func TestUpdateGuestNullableStrings(t *testing.T) {
	fields := map[string]func(UpdateGuestRequest) string{
		"lastName":      func(r UpdateGuestRequest) string { return show(r.LastName.Set, r.LastName.Value) },
		"notes":         func(r UpdateGuestRequest) string { return show(r.Notes.Set, r.Notes.Value) },
		"allergies":     func(r UpdateGuestRequest) string { return show(r.Allergies.Set, r.Allergies.Value) },
		"customMessage": func(r UpdateGuestRequest) string { return show(r.CustomMessage.Set, r.CustomMessage.Value) },
	}
	for name, field := range fields {
		for body, want := range map[string]string{
			`{"revision":1}`:                            "unchanged",
			`{"revision":1,"` + name + `":null}`:        "null",
			`{"revision":1,"` + name + `":"  value  "}`: "set:value",
		} {
			input, err := decodeUpdate(t, body)
			if err != nil {
				t.Errorf("%s: %v", body, err)
			} else if got := field(input); got != want {
				t.Errorf("%s: got %q, want %q", body, got, want)
			}
		}
	}
}

func TestUpdateGuestRejectsBlankText(t *testing.T) {
	for _, name := range []string{"firstName", "lastName", "phoneNumber", "affiliation", "language", "rsvp", "notes", "allergies", "customMessage"} {
		for _, blank := range []string{`""`, `"   "`} {
			body := `{"revision":1,"` + name + `":` + blank + `}`
			if _, err := decodeUpdate(t, body); err == nil {
				t.Errorf("%s: accepted", body)
			}
		}
	}
}

func TestUpdateGuestRejectsNullForNotNullFields(t *testing.T) {
	for _, name := range []string{"firstName", "phoneNumber", "affiliation", "language", "rsvp", "plusOneAllowed"} {
		body := `{"revision":1,"` + name + `":null}`
		if _, err := decodeUpdate(t, body); err == nil {
			t.Errorf("%s: accepted", body)
		}
	}
}

// The guest has no list or number fields yet, so the types are checked directly.
func TestPatchFieldTypes(t *testing.T) {
	var input struct {
		Tags    optional.Optional[*[]int] `json:"tags" validate:"omitempty"`
		Count   optional.Optional[*int]   `json:"count" validate:"notnull"`
		Missing optional.Optional[*int]   `json:"missing" validate:"notnull"`
	}
	if err := json.Unmarshal([]byte(`{"tags":[],"count":0}`), &input); err != nil {
		t.Fatal(err)
	}
	if err := configs.GetValidator().Struct(&input); err != nil {
		t.Fatal(err)
	}
	if !input.Tags.Set || input.Tags.Value == nil || len(*input.Tags.Value) != 0 || !input.Count.Set || input.Missing.Set {
		t.Errorf("got %+v", input)
	}
}

func TestUpdateGuestPhoneIsTrimmedAndFormatted(t *testing.T) {
	input, err := decodeUpdate(t, `{"revision":1,"phoneNumber":" +972 50-234-5678 "}`)
	if err != nil {
		t.Fatal(err)
	}
	if got := show(input.PhoneNumber.Set, input.PhoneNumber.Value); got != "set:+972502345678" {
		t.Errorf("got %q", got)
	}
}

func TestUpdateGuestPlusOneAllowed(t *testing.T) {
	for _, want := range []bool{true, false} {
		input, err := decodeUpdate(t, fmt.Sprintf(`{"revision":1,"plusOneAllowed":%t}`, want))
		if err != nil || input.PlusOneAllowed.Value == nil || *input.PlusOneAllowed.Value != want {
			t.Errorf("%t: %v", want, err)
		}
	}
	input, err := decodeUpdate(t, `{"revision":1}`)
	if err != nil || input.PlusOneAllowed.Set {
		t.Errorf("missing: set=%t %v", input.PlusOneAllowed.Set, err)
	}
}

func TestUpdateGuestRejectsBadBodies(t *testing.T) {
	for _, body := range []string{
		`{}`, `null`, `{"revision":0}`, `{"revision":1,"plusOneAllowed":""}`,
		`{"revision":1,"tags":[]}`, `{"revision":1,"id":2}`, `{"revision":1,"notes":5}`,
	} {
		if _, err := decodeUpdate(t, body); err == nil {
			t.Errorf("%s: accepted", body)
		}
	}
}

func TestCreateGuestOptionalText(t *testing.T) {
	create := func(field, value string) (CreateGuestRequest, error) {
		t.Helper()
		input := CreateGuestRequest{}
		body := `{"firstName":"Test","phoneNumber":"+972502345678","affiliation":"both","` + field + `":` + value + `}`
		if err := json.Unmarshal([]byte(body), &input, json.RejectUnknownMembers(true)); err != nil {
			t.Fatal(err)
		}
		if err := input.Normalize(); err != nil {
			t.Fatal(err)
		}
		return input, configs.GetValidator().Struct(&input)
	}

	fields := map[string]func(CreateGuestRequest) *string{
		"lastName":      func(r CreateGuestRequest) *string { return r.LastName },
		"notes":         func(r CreateGuestRequest) *string { return r.Notes },
		"allergies":     func(r CreateGuestRequest) *string { return r.Allergies },
		"customMessage": func(r CreateGuestRequest) *string { return r.CustomMessage },
	}
	for name, field := range fields {
		for _, blank := range []string{`""`, `"   "`} {
			if _, err := create(name, blank); err == nil {
				t.Errorf("%s: accepted %s", name, blank)
			}
		}
		if input, err := create(name, "null"); err != nil || field(input) != nil {
			t.Errorf("%s: null: got %v, %v", name, field(input), err)
		}
		if input, err := create(name, `"  value "`); err != nil || field(input) == nil || *field(input) != "value" {
			t.Errorf("%s: text: got %v, %v", name, field(input), err)
		}
	}
}

package configs

import (
	"regexp"

	"github.com/go-playground/validator/v10"
	"github.com/nyaruka/phonenumbers/v2"
)

// Match the international phone format accepted by the guests table.
var guestPhonePattern = regexp.MustCompile(`^\+[1-9][0-9]{1,14}$`)

func phoneValidationFunc(fl validator.FieldLevel) bool {
	num, err := phonenumbers.Parse(fl.Field().String(), "IL") // fallback region if '+' is omitted
	if err != nil {
		return false
	}
	return phonenumbers.IsValidNumber(num)
}

var validate = newValidator()

func newValidator() *validator.Validate {
	v := validator.New(validator.WithRequiredStructEnabled())

	err := v.RegisterValidation("guest_phone", phoneValidationFunc)
	if err != nil {
		panic(err)
	}

	return v
}

func GetValidator() *validator.Validate {
	return validate
}

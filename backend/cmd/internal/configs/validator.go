package configs

import "github.com/go-playground/validator/v10"

var validate = newValidator()

func newValidator() *validator.Validate {
	v := validator.New(validator.WithRequiredStructEnabled())

	return v
}

func GetValidator() *validator.Validate {
	return validate
}

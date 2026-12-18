package configs

import (
	"reflect"
	"strings"

	"github.com/go-playground/validator/v10"
	"github.com/nyaruka/phonenumbers/v2"
)

func phoneValidationFunc(fl validator.FieldLevel) bool {
	phone := fl.Field().String()

	num, err := phonenumbers.Parse(phone, "")
	if err != nil {
		return false
	}
	return phonenumbers.IsValidNumber(num)
}

var validate = newValidator()

func newValidator() *validator.Validate {
	v := validator.New(validator.WithRequiredStructEnabled())

	// Report fields by their JSON names so clients can match errors to inputs.
	v.RegisterTagNameFunc(func(field reflect.StructField) string {
		name, _, _ := strings.Cut(field.Tag.Get("json"), ",")
		if name == "-" {
			return ""
		}
		if name == "" {
			return field.Name
		}
		return name
	})

	err := v.RegisterValidation("phone", phoneValidationFunc)
	if err != nil {
		panic(err)
	}

	return v
}

func GetValidator() *validator.Validate {
	return validate
}

type CustomValidator struct {
	Engine *validator.Validate
}

func NewCustomValidator() *CustomValidator {
	return &CustomValidator{
		Engine: validate,
	}
}

func (v *CustomValidator) Validate(i any) error {
	return v.Engine.Struct(i)
}

package configs

import (
	"regexp"

	"github.com/go-playground/validator/v10"
	"github.com/nyaruka/phonenumbers/v2"
)

var e164Phone = regexp.MustCompile(`^\+[1-9][0-9]{1,14}$`)

func phoneValidationFunc(fl validator.FieldLevel) bool {
	phone := fl.Field().String()
	if !e164Phone.MatchString(phone) {
		return false
	}

	num, err := phonenumbers.Parse(phone, "")
	if err != nil {
		return false
	}
	return phonenumbers.IsValidNumber(num)
}

var validate = newValidator()

func newValidator() *validator.Validate {
	v := validator.New(validator.WithRequiredStructEnabled())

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

package configs

import (
	"context"
	"reflect"
	"strings"

	"github.com/go-playground/locales/en"
	ut "github.com/go-playground/universal-translator"
	"github.com/go-playground/validator/v10"
	translations "github.com/go-playground/validator/v10/translations/en"
	"github.com/nyaruka/phonenumbers/v2"
)

var validate, english = newValidator()

func newValidator() (*validator.Validate, ut.Translator) {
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

	trans := ut.New(en.New()).GetFallback()
	if err := translations.RegisterDefaultTranslations(v, trans); err != nil {
		panic(err)
	}

	registerPhoneValidator(v, trans)
	// For optional.Optional: the field may be left out, but not sent as null.
	v.RegisterAlias("notnull", "omitnil,required")
	registerTranslation(v, trans, "notnull", "This field cannot be null.")
	// The default translation would include the forbidden null byte.
	registerTranslation(v, trans, "excludesrune", "Remove invalid characters from the text.")

	return v, trans
}

func registerPhoneValidator(v *validator.Validate, trans ut.Translator) {
	const tag = "phone"
	err := v.RegisterValidation(tag, func(fl validator.FieldLevel) bool {
		num, err := phonenumbers.Parse(fl.Field().String(), "")
		return err == nil && phonenumbers.IsValidNumber(num)
	})

	if err != nil {
		panic(err)
	}

	registerTranslation(v, trans, tag, "Enter a valid phone number.")
}

func registerTranslation(v *validator.Validate, trans ut.Translator, tag, message string) {
	err := v.RegisterTranslation(tag, trans, func(t ut.Translator) error {
		return t.Add(tag, message, true)
	}, func(t ut.Translator, field validator.FieldError) string {
		text, err := t.T(field.Tag())
		if err != nil {
			return "Enter a valid value."
		}

		return text
	})

	if err != nil {
		panic(err)
	}
}

func ValidationMessage(field validator.FieldError) string {
	message := field.Translate(english)
	// An unregistered rule falls back to the validator's internal error.
	if message == "" || message == field.Error() {
		return "Enter a valid value."
	}
	return message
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

func (v *CustomValidator) ValidateCtx(ctx context.Context, i any) error {
	return v.Engine.StructCtx(ctx, i)
}

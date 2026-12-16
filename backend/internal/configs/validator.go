package configs

import (
	"reflect"
	"strings"

	"github.com/go-playground/locales/en"
	"github.com/go-playground/locales/he"
	ut "github.com/go-playground/universal-translator"
	"github.com/go-playground/validator/v10"
	entranslations "github.com/go-playground/validator/v10/translations/en"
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

var (
	translator = newTranslator()
	validate   = newValidator()
)

func newTranslator() ut.Translator {
	english := en.New()
	hebrew := he.New()
	trans, _ := ut.New(english, hebrew).GetTranslator("en")
	return trans
}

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

	if err := entranslations.RegisterDefaultTranslations(v, translator); err != nil {
		panic(err)
	}

	if err := registerFieldMessages(v, translator); err != nil {
		panic(err)
	}

	return v
}

// fieldMessages are shown under the input, so they leave out the field name.
// {0} is the rule's parameter, such as 100 in max=100. A tag gets its "-text"
// or "-items" message when the field is a string or a list.
var fieldMessages = map[string]string{
	"required":     "Required",
	"min":          "Must be at least {0}",
	"min-text":     "Must be at least {0} characters",
	"min-items":    "Must have at least {0} items",
	"max":          "Must be at most {0}",
	"max-text":     "Must be at most {0} characters",
	"max-items":    "Must have at most {0} items",
	"gt":           "Must be greater than {0}",
	"email":        "Must be a valid email address",
	"phone":        "Must be a valid phone number",
	"excludesrune": "Contains a character that is not allowed",
	"validateFn":   "Must be one of the allowed values",
}

// registerFieldMessages replaces the library's English text for the tags
// above. Other tags keep the library's default message.
func registerFieldMessages(v *validator.Validate, trans ut.Translator) error {
	for key, text := range fieldMessages {
		if err := trans.Add("field."+key, text, true); err != nil {
			return err
		}
	}

	for tag := range fieldMessages {
		if strings.Contains(tag, "-") {
			continue
		}

		err := v.RegisterTranslation(tag, trans,
			func(ut.Translator) error { return nil },
			translateFieldError,
		)
		if err != nil {
			return err
		}
	}

	return nil
}

func translateFieldError(trans ut.Translator, fe validator.FieldError) string {
	key := "field." + fe.Tag()
	switch fe.Kind() {
	case reflect.String:
		if msg, err := trans.T(key+"-text", fe.Param()); err == nil {
			return msg
		}
	case reflect.Slice, reflect.Array, reflect.Map:
		if msg, err := trans.T(key+"-items", fe.Param()); err == nil {
			return msg
		}
	}

	msg, err := trans.T(key, fe.Param())
	if err != nil {
		return fe.Error()
	}
	return msg
}

func GetValidator() *validator.Validate {
	return validate
}

// GetTranslator returns the English translator registered with the validator,
// for turning validator.ValidationErrors into messages.
func GetTranslator() ut.Translator {
	return translator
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

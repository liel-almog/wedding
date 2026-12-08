package models

type GuestModel struct {
	ID          int64  `json:"id"`
	FirstName   string `json:"firstName" validate:"required,max=100"`
	LastName    string `json:"lastName" validate:"max=100"`
	PhoneNumber string `json:"phoneNumber" validate:"required"`
	RSVP        string `json:"rsvp" validate:"required,oneof=attending maybe declined"`
	Notes       string `json:"notes" validate:"max=1000"`
	Allergies   string `json:"allergies" validate:"max=1000"`
}

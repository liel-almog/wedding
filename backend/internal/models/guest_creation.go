package models

type GuestDetails struct {
	FirstName   string `json:"firstName" validate:"required,max=100"`
	LastName    string `json:"lastName" validate:"required,max=100"`
	PhoneNumber string `json:"phoneNumber" validate:"required"`
	RSVP        string `json:"rsvp" validate:"required,oneof=attending maybe declined"`
	Notes       string `json:"notes" validate:"max=1000"`
	Allergies   string `json:"allergies" validate:"max=1000"`
}

type CreateGuestRequest struct {
	GuestDetails
}

type CreateGuestResponse struct {
	ID int64 `json:"id" validate:"gt=0"`
	GuestDetails
}

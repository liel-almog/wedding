package services

import (
	"context"
	"errors"
	"strings"

	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/repositories"
)

var ErrInvalidGuest = errors.New("invalid guest details")

// GuestService handles guest operations.
type GuestService interface {
	Create(ctx context.Context, details models.GuestDetails) (models.Guest, error)
}

type guestService struct {
	guests repositories.GuestRepository
}

func NewGuestService(guests repositories.GuestRepository) GuestService {
	return &guestService{guests: guests}
}

func (s *guestService) Create(ctx context.Context, details models.GuestDetails) (models.Guest, error) {
	details.FirstName = strings.TrimSpace(details.FirstName)
	details.LastName = strings.TrimSpace(details.LastName)
	details.PhoneNumber = strings.TrimSpace(details.PhoneNumber)
	details.Notes = strings.TrimSpace(details.Notes)
	details.Allergies = strings.TrimSpace(details.Allergies)

	if err := configs.GetValidator().StructCtx(ctx, details); err != nil {
		return models.Guest{}, ErrInvalidGuest
	}

	return s.guests.InsertGuest(ctx, details)
}

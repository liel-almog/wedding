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
	Create(ctx context.Context, details *models.GuestDetails) (models.Guest, error)
}

type guestService struct {
	guests repositories.GuestRepository
}

func NewGuestService(guests repositories.GuestRepository) GuestService {
	return &guestService{guests: guests}
}

func (s *guestService) Create(ctx context.Context, details *models.GuestDetails) (models.Guest, error) {
	normalized := *details
	normalized.FirstName = strings.TrimSpace(normalized.FirstName)
	normalized.LastName = strings.TrimSpace(normalized.LastName)
	normalized.PhoneNumber = strings.TrimSpace(normalized.PhoneNumber)
	normalized.Notes = strings.TrimSpace(normalized.Notes)
	normalized.Allergies = strings.TrimSpace(normalized.Allergies)

	if err := configs.GetValidator().StructCtx(ctx, normalized); err != nil {
		return models.Guest{}, ErrInvalidGuest
	}

	return s.guests.Insert(ctx, &normalized)
}

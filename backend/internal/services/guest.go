package services

import (
	"context"

	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/repositories"
)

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
	return s.guests.Insert(ctx, details)
}

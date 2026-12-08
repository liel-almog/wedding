package services

import (
	"context"

	"github.com/liel-almog/wedding/internal/models"
)

type guestInserter interface {
	InsertGuest(context.Context, models.GuestDetails) (int64, error)
}

type GuestCreationService struct {
	guests guestInserter
}

func NewGuestCreationService(guests guestInserter) *GuestCreationService {
	return &GuestCreationService{guests: guests}
}

func (s *GuestCreationService) Create(ctx context.Context, details models.GuestDetails) (int64, error) {
	return s.guests.InsertGuest(ctx, details)
}

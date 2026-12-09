package services

import (
	"context"
	"crypto/sha256"

	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/repositories"
)

// GuestService handles guest operations.
type GuestService interface {
	Create(ctx context.Context, details *models.GuestFields) (models.Guest, error)
}

type guestService struct {
	guests repositories.GuestRepository
}

func NewGuestService(guests repositories.GuestRepository) GuestService {
	return &guestService{guests: guests}
}

func (s *guestService) Create(ctx context.Context, details *models.GuestFields) (models.Guest, error) {
	phoneHash := sha256.Sum256([]byte(details.PhoneNumber))
	details.PhoneHash = phoneHash[:]

	return s.guests.Insert(ctx, details)
}

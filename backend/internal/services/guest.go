package services

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/repositories"
)

type GuestService struct {
	guestRepository *repositories.GuestRepository
}

func NewGuestService(guestRepository *repositories.GuestRepository) *GuestService {
	return &GuestService{guestRepository: guestRepository}
}

func (s *GuestService) Create(ctx context.Context, guest models.NewGuest) (models.Guest, error) {
	invitationUUID, err := uuid.NewV7()
	if err != nil {
		return models.Guest{}, fmt.Errorf("generate invitation UUID: %w", err)
	}

	return s.guestRepository.Insert(ctx, guest, invitationUUID)
}

func (s *GuestService) List(ctx context.Context) ([]models.Guest, error) {
	return s.guestRepository.List(ctx)
}

func (s *GuestService) Get(ctx context.Context, id int64) (models.Guest, error) {
	return s.guestRepository.Get(ctx, id)
}

func (s *GuestService) Update(ctx context.Context, guest models.Guest, editor string) (models.Guest, error) {
	return s.guestRepository.Update(ctx, guest, editor)
}

func (s *GuestService) RotateInvitation(ctx context.Context, id int64) (uuid.UUID, error) {
	invitationUUID, err := uuid.NewV7()
	if err != nil {
		return uuid.Nil, fmt.Errorf("generate invitation UUID: %w", err)
	}

	if err := s.guestRepository.UpdateInvitationUUID(ctx, id, invitationUUID); err != nil {
		return uuid.Nil, err
	}
	return invitationUUID, nil
}

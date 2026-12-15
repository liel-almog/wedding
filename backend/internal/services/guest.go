package services

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/repositories"
)

type GuestService interface {
	Create(ctx context.Context, guest models.NewGuest) (models.Guest, error)
	List(ctx context.Context) ([]models.Guest, error)
	RotateInvitation(ctx context.Context, id int64) (uuid.UUID, error)
}

type guestServiceImpl struct {
	guestRepository *repositories.GuestRepository
}

func NewGuestService(guestRepository *repositories.GuestRepository) GuestService {
	return &guestServiceImpl{guestRepository: guestRepository}
}

func (s *guestServiceImpl) Create(ctx context.Context, guest models.NewGuest) (models.Guest, error) {
	invitationUUID, err := uuid.NewV7()
	if err != nil {
		return models.Guest{}, fmt.Errorf("generate invitation UUID: %w", err)
	}

	return s.guestRepository.Insert(ctx, guest, invitationUUID)
}

func (s *guestServiceImpl) List(ctx context.Context) ([]models.Guest, error) {
	return s.guestRepository.List(ctx)
}

func (s *guestServiceImpl) RotateInvitation(ctx context.Context, id int64) (uuid.UUID, error) {
	invitationUUID, err := uuid.NewV7()
	if err != nil {
		return uuid.Nil, fmt.Errorf("generate invitation UUID: %w", err)
	}

	if err := s.guestRepository.UpdateInvitationUUID(ctx, id, invitationUUID); err != nil {
		return uuid.Nil, err
	}
	return invitationUUID, nil
}

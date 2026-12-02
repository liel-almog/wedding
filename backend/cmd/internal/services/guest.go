package services

import (
	"context"

	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/repositories"
)

type GuestService interface {
	Get(ctx context.Context) (*models.Invitation, error)
}

type guestService struct {
	guestRepository repositories.GuestRepository
}

func (g guestService) Get(ctx context.Context) (*models.Invitation, error) {
	return nil, nil
}

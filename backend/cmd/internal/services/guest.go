package services

import (
	"context"

	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/repositories"
)

type GuestService struct {
	Store repositories.GuestRepository
}

func (g GuestService) Get(ctx context.Context, hash []byte) (*models.Invitation, error) {

	return nil, nil
}

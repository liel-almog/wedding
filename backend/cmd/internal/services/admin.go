package services

import (
	"context"

	"github.com/liel-almog/wedding/cmd/internal/repositories"
)

type AdminService interface {
}

type adminServiceImpl struct {
	adminRepository repositories.AdminRepository
}

func (a adminServiceImpl) Authorize(ctx context.Context, userID string) error {
	return nil
}

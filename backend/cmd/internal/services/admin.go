package services

import (
	"context"

	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

// ErrAdminRequired is retained for existing callers; apperrors owns the value.
var ErrAdminRequired = apperrors.ErrAdminRequired

type AdminRepository interface {
	Contains(context.Context, string) (bool, error)
}

type Admin struct{ Store AdminRepository }

func (a Admin) Authorize(ctx context.Context, userID string) error {
	allowed, err := a.Store.Contains(ctx, userID)
	if err != nil {
		return err
	}
	if !allowed {
		return ErrAdminRequired
	}
	return nil
}

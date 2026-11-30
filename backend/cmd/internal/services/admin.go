package services

import (
	"context"
	"errors"
)

var ErrAdminRequired = errors.New("admin access required")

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

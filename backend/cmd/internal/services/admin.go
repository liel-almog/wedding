package services

import (
	"context"
)

type Admin struct{}

func (a Admin) Authorize(ctx context.Context, userID string) error {
	return nil
}

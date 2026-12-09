package services

import (
	"github.com/liel-almog/wedding/internal/repositories"
)

type AdminService interface {
}

type adminServiceImpl struct {
	adminRepository repositories.AdminRepository
}

func NewAdminService(adminRepository repositories.AdminRepository) AdminService {
	return &adminServiceImpl{adminRepository: adminRepository}
}

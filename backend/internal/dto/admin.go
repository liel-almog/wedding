package dto

// AdminProfileResponse contains the public fields returned for the signed-in admin.
type AdminProfileResponse struct {
	FullName string `json:"fullName"`
}

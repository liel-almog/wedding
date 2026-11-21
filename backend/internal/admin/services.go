package admin

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"regexp"
)

var phonePattern = regexp.MustCompile(`^\+[1-9][0-9]{1,14}$`)

func (a Invitations) token() (string, []byte, []byte, error) {
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return "", nil, nil, err
	}
	hash := sha256.Sum256(raw)
	block, err := aes.NewCipher(a.Key)
	if err != nil {
		return "", nil, nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", nil, nil, err
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err = rand.Read(nonce); err != nil {
		return "", nil, nil, err
	}
	return base64.RawURLEncoding.EncodeToString(raw), hash[:], gcm.Seal(nonce, nonce, raw, nil), nil
}

var errCompanionInUse = errors.New("companion in use")

package configs

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

type Env struct {
	Port               string
	ClerkSecretKey     string
	DatabaseURL        string
	CORSAllowedOrigins []string
	WeddingStart       time.Time
}

type envReader struct {
	missing []string
	invalid error
}

func (r *envReader) lookup(key string, fallback []string) (string, bool) {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value, true
	}
	if len(fallback) > 0 {
		return fallback[0], true
	}
	r.missing = append(r.missing, key)
	return "", false
}

func (r *envReader) getString(key string, fallback ...string) string {
	value, _ := r.lookup(key, fallback)
	return value
}

func (r *envReader) getInt(key string, fallback ...string) int {
	raw, ok := r.lookup(key, fallback)
	if !ok {
		return 0
	}
	value, err := strconv.Atoi(raw)
	if err != nil && r.invalid == nil {
		r.invalid = fmt.Errorf("%w: %s must be an integer", apperrors.ErrInvalidEnv, key)
	}
	return value
}

func (r *envReader) getStrings(key string, fallback ...string) []string {
	raw, ok := r.lookup(key, fallback)
	if !ok {
		return nil
	}
	var values []string
	for value := range strings.SplitSeq(raw, ",") {
		value = strings.TrimSpace(value)
		u, err := url.Parse(value)
		if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" ||
			u.User != nil || value != u.Scheme+"://"+u.Host || strings.Contains(value, "*") {
			if r.invalid == nil {
				r.invalid = fmt.Errorf("%w: specify exact frontend origins", apperrors.ErrInvalidEnv)
			}
			continue
		}
		values = append(values, value)
	}
	return values
}

// Load reads and validates the configuration from the environment.
func Load() (Env, error) {
	return initEnv()
}

func initEnv() (Env, error) {
	if err := godotenv.Load(); err != nil && !errors.Is(err, os.ErrNotExist) {
		return Env{}, fmt.Errorf("load environment: %w", errors.Join(apperrors.ErrInvalidEnv, err))
	}

	var reader envReader
	env := Env{
		Port:               reader.getString("PORT", "8080"),
		ClerkSecretKey:     reader.getString("CLERK_SECRET_KEY"),
		DatabaseURL:        reader.getString("DATABASE_URL"),
		CORSAllowedOrigins: reader.getStrings("CORS_ALLOWED_ORIGINS"),
		WeddingStart:       time.Date(2027, 03, 9, 19, 30, 0, 0, time.Now().Local().Location()),
	}

	if len(reader.missing) > 0 {
		return Env{}, &apperrors.MissingEnvError{Env: reader.missing}
	}

	if !strings.HasPrefix(env.ClerkSecretKey, "sk_test_") {
		return Env{}, fmt.Errorf("%w: set CLERK_SECRET_KEY to a development secret key", apperrors.ErrInvalidEnv)
	}
	if reader.invalid != nil {
		return Env{}, reader.invalid
	}
	return env, nil
}

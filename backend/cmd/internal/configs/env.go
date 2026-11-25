package configs

import (
	"fmt"
	"os"
	"strconv"
	"strings"
	"sync"

	"github.com/joho/godotenv"
	"github.com/liel-almog/wedding/cmd/internal/apperrors"
)

type Env struct {
	Port               string
	ClerkAPIKey        string
	DatabaseURL        string
	CORSAllowedOrigins []string
}

var loadEnv = sync.OnceValues(initEnv)

func intKey(key string, fallback int) (int, bool) {
	value, ok := os.LookupEnv(key)
	if ok {
		parsed, err := strconv.Atoi(value)
		if err != nil {
			return fallback, false
		}

		return parsed, true
	}

	return fallback, false
}

func strListKey(key string, fallback ...string) ([]string, bool) {
	value, ok := os.LookupEnv(key)
	if ok {
		return strings.Split(value, ","), true
	}

	if len(fallback) > 0 {
		return fallback, true
	}

	return nil, false
}

func strKey(key string, fallback string) (string, bool) {
	value, ok := os.LookupEnv(key)
	if ok {
		return value, true
	}

	if fallback != "" {
		return fallback, true
	}

	return key, false
}

type envReader struct {
	missing []string
	invalid error
}

func (r *envReader) lookup(key string, fallback []string) (string, bool) {
	if value, ok := os.LookupEnv(key); ok {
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

	value, err := strconv.Atoi(strings.TrimSpace(raw))
	if err != nil && r.invalid == nil {
		r.invalid = fmt.Errorf("%w: %s must be an integer", apperrors.ErrInvalidEnv, key)
	}

	return value
}

func (r *envReader) getStrings(key string, fallback ...string) []string {
	raw, _ := r.lookup(key, fallback)
	var values []string
	for value := range strings.SplitSeq(raw, ",") {
		if value = strings.TrimSpace(value); value != "" {
			values = append(values, value)
		}
	}

	return values
}

// Load returns a copy of the validated configuration or the cached loading error.
func Load() (Env, error) {
	env, err := loadEnv()
	if err != nil {
		return Env{}, err
	}

	return env, nil
}

func initEnv() (Env, error) {
	_ = godotenv.Load()

	var reader envReader
	env := Env{
		Port:               reader.getString("PORT", "8080"),
		ClerkAPIKey:        reader.getString("CLERK_API_KEY"),
		DatabaseURL:        reader.getString("DATABASE_URL"),
		CORSAllowedOrigins: reader.getStrings("CORS_ALLOWED_ORIGINS", "http://localhost:3000"),
	}

	if len(reader.missing) > 0 {
		return Env{}, &apperrors.MissingEnvError{Env: reader.missing}
	}

	if reader.invalid != nil {
		return Env{}, reader.invalid
	}

	return env, nil
}

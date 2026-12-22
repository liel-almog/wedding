package origins

import (
	"errors"
	"fmt"
	"net"
	"net/url"
	"strings"

	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
)

// Matcher checks frontend origins for both CORS and Clerk session tokens.
type Matcher struct {
	exact     []string
	wildcards []wildcardOrigin
}

type wildcardOrigin struct {
	scheme string
	domain string
}

func NewMatcher(origins []string) (*Matcher, error) {
	var allowed Matcher
	for i, origin := range origins {
		if err := allowed.add(origin); err != nil {
			return nil, fmt.Errorf("%w: CORS_ALLOWED_ORIGINS entry %d: %w", apperrors.ErrInvalidEnv, i+1, err)
		}
	}

	return &allowed, nil
}

func parseOrigin(origin string, allowWildcard bool) (*url.URL, error) {
	u, err := url.Parse(origin)

	if err != nil {
		return nil, errors.New("expected an HTTP(S) origin such as http://localhost:3000")
	}

	if u.Scheme != "https" && u.Scheme != "http" {
		return nil, errors.New("expected an HTTP(S) origin such as http://localhost:3000")
	}

	if u.Hostname() == "" {
		return nil, errors.New("expected an HTTP(S) origin such as http://localhost:3000")
	}

	if !strings.EqualFold(origin, u.Scheme+"://"+u.Host) {
		return nil, errors.New("remove credentials, paths, trailing slashes, queries and fragments")
	}

	hostname := u.Hostname()
	count := strings.Count(hostname, "*")

	if count > 0 {
		domain, leading := strings.CutPrefix(hostname, "*.")
		if !allowWildcard || count > 1 || !leading {
			return nil, errors.New("only one leading *. is permitted in configured origins")
		}

		hostname = domain
	}

	if !validHostname(hostname) && net.ParseIP(hostname) == nil {
		return nil, errors.New("invalid hostname")
	}

	return u, nil
}

func (allowed *Matcher) add(origin string) error {
	u, err := parseOrigin(origin, true)
	if err != nil {
		return err
	}

	domain, wildcard := strings.CutPrefix(strings.ToLower(u.Hostname()), "*.")
	if !wildcard {
		allowed.exact = append(allowed.exact, origin)
		return nil
	}

	if u.Host != u.Hostname() {
		return errors.New("wildcard origins cannot include a port")
	}

	// Hard coded
	if domain != "lielalmog.com" && !strings.HasSuffix(domain, ".lielalmog.com") {
		return errors.New("use a single leading wildcard under lielalmog.com, e.g. https://*.preview.wedding.lielalmog.com")
	}

	allowed.wildcards = append(allowed.wildcards, wildcardOrigin{scheme: u.Scheme, domain: domain})
	return nil
}

func validHostname(hostname string) bool {
	return configs.GetValidator().Var(hostname, "hostname_rfc1123") == nil
}

func (allowed *Matcher) Matches(origin string) bool {
	for _, exact := range allowed.exact {
		if strings.EqualFold(origin, exact) {
			return true
		}
	}

	if len(allowed.wildcards) == 0 {
		return false
	}

	u, err := parseOrigin(origin, false)
	if err != nil || u.Host != u.Hostname() {
		return false
	}

	label, domain, found := strings.Cut(strings.ToLower(u.Hostname()), ".")
	if !found || label == "" {
		return false
	}

	for _, wildcard := range allowed.wildcards {
		if u.Scheme == wildcard.scheme && domain == wildcard.domain {
			return true
		}
	}
	return false
}

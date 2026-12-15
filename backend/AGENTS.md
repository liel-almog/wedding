# Backend guidance

- DO NOT start you own postgres
- DO NOT modify go.mod OR go.sum, ask before installing packages
- DO NOT create tests unless explicitly requested
- Keep routes, controllers, models, services and repositories in their own packages under `internal/`.
- Group all API routes by resource or domain. Set authentication requirements per endpoint and apply the appropriate middleware where required.
- Do not pass environment values as function arguments. A function reads the env it needs.
- Verify changes with `go test ./...`.

## Go Documentation

When you need to check API signatures, types, or docs for standard library or third-party Go packages, run `go doc <pkg>` or `go doc <pkg>.<Symbol>` (e.g., `go doc net/http.Client` or `go doc github.com/gin-gonic/gin.Context`). If a dependency isn't downloaded yet, run `go mod download` first.

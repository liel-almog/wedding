# Backend guidance

- DO NOT start you own postgres
- DO NOT modify go.mod OR go.sum, ask before installing packages
- DO NOT create tests unless explicitly requested
- Keep routes, controllers, models, services and repositories in their own packages under `internal/`.
- Do not pass environment values as function arguments. A function reads the env it needs.
- Verify changes with `go test ./...`.

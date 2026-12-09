package pgerrors

import (
	"errors"
	"slices"

	"github.com/jackc/pgx/v5/pgconn"
)

// HasSQLState reports whether err wraps a PostgreSQL error with the given SQLSTATE.
func HasSQLState(err error, code string) bool {
	pgErr, ok := errors.AsType[*pgconn.PgError](err)
	return ok && pgErr.Code == code
}

// HasAnySQLState reports whether err contains a PostgreSQL error whose SQLSTATE matches one of codes.
func HasAnySQLState(err error, codes ...string) bool {
	pgErr, ok := errors.AsType[*pgconn.PgError](err)
	return ok && slices.Contains(codes, pgErr.Code)
}

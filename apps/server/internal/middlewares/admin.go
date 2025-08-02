package middlewares

import (
	"crypto/subtle"
	"net/http"
	"os"
	"server/internal/types"
	"server/pkg/enums"

	"github.com/labstack/echo/v4"
)

// AdminMiddleware checks if the user is an admin or if they provide a valid admin token.
func AdminMiddleware() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			ac := c.(*types.AppContext)

			if ac.Role != enums.RoleAdmin {
				token := c.Request().Header.Get("X-Admin-Token")
				if token == "" {
					return echo.NewHTTPError(http.StatusForbidden, "you do not have permission to do this")
				}

				if err := validateAdminToken(token); err != nil {
					return err
				}
			}

			return next(ac)
		}
	}
}

// Checks if the provided admin token matches the one stored in the environment variable.
func validateAdminToken(token string) error {
	admin := os.Getenv("ADMIN_TOKEN")

	if len(token) != len(admin) {
		return echo.NewHTTPError(403, "invalid admin token")
	}

	if subtle.ConstantTimeCompare([]byte(token), []byte(admin)) != 1 {
		return echo.NewHTTPError(403, "invalid admin token")
	}

	return nil
}

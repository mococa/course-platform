package middlewares

import (
	"net/http"
	"server/internal/types"
	"strings"

	"github.com/labstack/echo/v4"
)

// AuthMiddleware is a middleware that checks for authorization tokens in the request headers.
// If the token is valid, it extracts the user ID and sets it in the context.
// If the token is missing or invalid, it returns an unauthorized error.
func AuthMiddleware() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			ac := c.(*types.AppContext)

			token := strings.TrimPrefix(c.Request().Header.Get(echo.HeaderAuthorization), "Bearer ")

			if token == "" {
				return echo.NewHTTPError(http.StatusUnauthorized, "Missing authorization token")
			}

			sess, err := ac.Services.Sessions.GetSession(token)
			if err != nil {
				return echo.NewHTTPError(http.StatusUnauthorized, "Invalid or expired session")
			}

			ac.UserID = sess.UserID
			ac.Role = sess.Role

			go ac.Services.Sessions.UpdateSession(sess)
			c.Response().Header().Set(echo.HeaderAuthorization, "Bearer "+sess.Token)

			return next(ac)
		}
	}
}

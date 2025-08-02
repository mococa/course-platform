package middlewares

import (
	"context"
	"net/http"
	"time"

	"github.com/labstack/echo/v4"
)

const seconds = 5 * time.Second

// TimeoutMiddleware is a middleware that sets a timeout for the request processing.
// If the request takes longer than the specified duration, it returns a 408 Request Timeout error.
// This is useful to prevent long-running requests from blocking the server.
func TimeoutMiddleware(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c echo.Context) error {
		ctx, cancel := context.WithTimeout(c.Request().Context(), seconds)
		defer cancel()

		c.SetRequest(c.Request().WithContext(ctx))

		done := make(chan error, 1)
		go func() {
			done <- next(c)
		}()

		select {
		case <-ctx.Done():
			if ctx.Err() == context.DeadlineExceeded {
				return echo.NewHTTPError(http.StatusRequestTimeout, "Request timed out")
			}
			return ctx.Err()
		case err := <-done:
			return err
		}
	}
}

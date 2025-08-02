package middlewares

import (
	"server/internal/services"
	"server/internal/types"

	"github.com/labstack/echo/v4"
)

func WrapAppContext(services *services.Services) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			ac := &types.AppContext{
				Context:  c,
				Services: services,
			}

			return next(ac)
		}
	}
}

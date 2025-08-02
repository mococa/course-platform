package types

import (
	"server/internal/services"
	"server/pkg/enums"

	"github.com/labstack/echo/v4"
)

type AppContext struct {
	echo.Context
	*services.Services
	UserID int32
	Role   enums.UserRole
}

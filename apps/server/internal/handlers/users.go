package handlers

import (
	"database/sql"
	"errors"
	db "server/internal/db"
	repository "server/internal/db/generated"
	"server/internal/types"
	"server/pkg/enums"
	"server/pkg/notifier"

	"github.com/labstack/echo/v4"
)

func ListAllUsers(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := c.Request().Context()

	pagination, err := db.NewPagination(c)
	if err != nil {
		return err
	}

	users, err := ac.Services.DB.ListUsers(ctx, repository.ListUsersParams{
		Limit:  pagination.Limit,
		Offset: pagination.Offset(),
	})
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve users")
		}
	}

	if users == nil {
		users = []repository.User{}
	}

	count, err := ac.Services.DB.CountUsers(ctx)
	if err != nil {
		return echo.NewHTTPError(500, "failed to count users")
	}

	return c.JSON(200, map[string]interface{}{
		"users": users,
		"pagination": map[string]interface{}{
			"total":  count,
			"limit":  pagination.Limit,
			"page":   pagination.Page,
			"offset": pagination.Offset(),
		},
	})
}

type PromoteRequest struct {
	Email string `json:"email"`
}

func Promote(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := c.Request().Context()

	body := &PromoteRequest{}
	if err := c.Bind(body); err != nil {
		return echo.NewHTTPError(400, "invalid request body")
	}

	user, err := ac.Services.DB.FindUserByEmail(ctx, body.Email)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to find user by email")
		}

		return echo.NewHTTPError(404, "user not found")
	}

	if user.Role == string(enums.RoleAdmin) {
		return echo.NewHTTPError(400, "user is already an admin")
	}

	err = ac.Services.DB.UpdateUserRole(ctx, repository.UpdateUserRoleParams{
		ID:   user.ID,
		Role: string(enums.RoleAdmin),
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to update user role")
	}

	go ac.Services.Notifications.SendMessage(notifier.UserPromotedToAdminMessage(
		user.Email,
	))

	return c.JSON(200, map[string]string{
		"message": "User promoted to admin successfully",
		"email":   user.Email,
		"role":    string(enums.RoleAdmin),
	})
}

func Demote(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := c.Request().Context()

	body := &PromoteRequest{}
	if err := c.Bind(body); err != nil {
		return echo.NewHTTPError(400, "invalid request body")
	}

	user, err := ac.Services.DB.FindUserByEmail(ctx, body.Email)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to find user by email")
		}

		return echo.NewHTTPError(404, "user not found")
	}

	if user.Role == string(enums.RoleUser) {
		return echo.NewHTTPError(400, "user is already a regular user")
	}

	if user.ID == 1 {
		return echo.NewHTTPError(401, "you cannot demote the super admin user")
	}

	err = ac.Services.DB.UpdateUserRole(ctx, repository.UpdateUserRoleParams{
		ID:   user.ID,
		Role: string(enums.RoleUser),
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to update user role")
	}

	go ac.Services.Notifications.SendMessage(notifier.AdminDemotedToUserMessage(
		user.Email,
	))

	// Log the user out from all sessions
	go ac.Services.Sessions.RemoveUserSessions(user.ID)

	return c.JSON(200, map[string]string{
		"message": "Admin demoted to user successfully",
		"email":   user.Email,
		"role":    string(enums.RoleUser),
	})
}

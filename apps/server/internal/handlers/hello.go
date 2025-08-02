package handlers

import (
	"fmt"
	"server/internal/types"
	"time"

	"github.com/labstack/echo/v4"
)

// Hello is a simple handler that returns a "Hello, World!" message and logs the duration of the request.
func Hello(c echo.Context) error {
	return c.String(200, "Hello, World!")
}

// HelloDB checks the database connection by pinging it and returns the duration of the operation.
func HelloDB(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := c.Request().Context()

	start := time.Now()

	_, err := ac.Services.DB.Ping(ctx)
	if err != nil {
		return echo.NewHTTPError(500, "Failed to ping database: "+err.Error())
	}

	timeToEnd := string(time.Since(start).Milliseconds()) + "ms"

	return c.JSON(200, fmt.Sprint("Database successful pingged and it took: ", timeToEnd))
}

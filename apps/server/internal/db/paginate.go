package db

import (
	"strconv"

	"github.com/labstack/echo/v4"
)

type Pagination struct {
	Limit int32
	Page  int32
}

const PAGE_SIZE = "10"

func NewPagination(c echo.Context) (*Pagination, error) {
	pageStr := c.QueryParam("page")
	if pageStr == "" {
		pageStr = "1"
	}

	limit, err := strconv.Atoi(PAGE_SIZE)
	if err != nil || limit <= 0 {
		return nil, echo.NewHTTPError(400, "invalid limit parameter")
	}

	page, err := strconv.Atoi(pageStr)
	if err != nil || page <= 0 {
		return nil, echo.NewHTTPError(400, "invalid page parameter")
	}

	return &Pagination{
		Limit: int32(limit),
		Page:  int32(page),
	}, nil
}

func (p *Pagination) Offset() int32 {
	return (p.Page - 1) * p.Limit
}

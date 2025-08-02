package payments

import (
	"errors"
	"fmt"
	"strconv"
)

type PurchaseMetadata struct {
	Email    string
	UserID   int32
	CourseID int32
	Type     PurchaseType
}

var (
	ErrMissingUserID       = errors.New("invalid or missing user_id in metadata")
	ErrMissingCourseID     = errors.New("invalid or missing course_id in metadata")
	ErrMissingPurchaseType = errors.New("invalid or missing type in metadata")
	ErrInvalidPurchaseType = errors.New("invalid purchase type in metadata")
	ErrMissingEmail        = errors.New("missing email in metadata")
)

/*
Parses the purchase metadata from a map[string]string and returns a PurchaseMetadata struct.
It expects the metadata to contain keys "user_id", "course_id", and "type".
If any of these keys are missing or invalid, it returns an error.
*/
func ParsePurchaseMetadata(metadata map[string]string) (*PurchaseMetadata, error) {
	fmt.Println("Parsing purchase metadata:", metadata)
	email, ok := metadata["email"]
	if !ok {
		return nil, ErrMissingEmail
	}

	userId, err := strconv.ParseInt(metadata["user_id"], 10, 32)
	if err != nil {
		return nil, ErrMissingUserID
	}

	courseId, err := strconv.ParseInt(metadata["course_id"], 10, 32)
	if err != nil {
		return nil, ErrMissingCourseID
	}

	purchaseType, ok := metadata["type"]
	if !ok {
		return nil, ErrMissingPurchaseType
	}

	pt := PurchaseType(purchaseType)
	if !pt.IsValid() {
		return nil, ErrInvalidPurchaseType
	}

	return &PurchaseMetadata{
		UserID:   int32(userId),
		CourseID: int32(courseId),
		Type:     pt,
		Email:    email,
	}, nil
}

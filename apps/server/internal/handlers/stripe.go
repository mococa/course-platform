package handlers

import (
	"fmt"
	"io"
	repository "server/internal/db/generated"
	"server/internal/types"
	"server/pkg/notifier"
	"server/pkg/payments"
	"strconv"

	"github.com/labstack/echo/v4"
	"github.com/stripe/stripe-go/v82"
)

type CreatePaymentIntentRequest struct {
	CourseID int32 `json:"courseId"`
}

func CreatePaymentIntent(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	body := &CreatePaymentIntentRequest{}
	if err := c.Bind(body); err != nil {
		return echo.NewHTTPError(400, "invalid request body")
	}

	user, err := ac.Services.DB.FindUserByID(ctx, ac.UserID)
	if err != nil {
		return echo.NewHTTPError(500, "failed to retrieve user.")
	}

	course, err := ac.Services.DB.FindCourseByID(ctx, body.CourseID)
	if err != nil {
		return echo.NewHTTPError(404, "course not found")
	}

	if course.Price <= 0 {
		_, err = ac.Services.DB.EnrollUserInCourse(ctx, repository.EnrollUserInCourseParams{
			UserID:   int32(user.ID),
			CourseID: int32(course.ID),
		})
		if err != nil {
			return echo.NewHTTPError(500, "failed to enroll user in course")
		}

		return c.String(200, "User enrolled successfully in course")
	}

	// Create a payment intent using the services
	intent, err := ac.Services.Payments.CreatePaymentIntent(
		int64(course.Price),
		map[string]string{
			"email":     user.Email,
			"type":      string(payments.PurchaseTypeCourse),
			"user_id":   strconv.Itoa(int(user.ID)),
			"course_id": strconv.Itoa(int(course.ID)),
		},
	)
	if err != nil {
		return echo.NewHTTPError(500, "failed to create payment intent.")
	}

	msg := notifier.PaymentIntentCreatedMessage(
		intent.ID,
		user.ID,
		course.ID,
		intent.Amount,
	)
	go ac.Services.Notifications.SendMessage(msg)

	return c.JSON(200, map[string]interface{}{
		"intent":  intent,
		"message": "Payment intent created successfully",
	})
}

func CancelPaymentIntent(c echo.Context) error {
	ac := c.(*types.AppContext)

	intentId := c.Param("intentId")
	if intentId == "" {
		return echo.NewHTTPError(400, "intent ID is required")
	}

	err := ac.Services.Payments.CancelPaymentIntent(intentId)
	if err != nil {
		return echo.NewHTTPError(500, "failed to cancel payment intent")
	}

	msg := notifier.PaymentIntentCancelledMessage(intentId)
	go ac.Services.Notifications.SendMessage(msg)

	return c.String(200, "Payment intent cancelled successfully")
}

// StripeWebhook handles incoming Stripe webhook events.
// It processes the event and performs actions based on the event type.
func StripeWebhook(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	body, err := io.ReadAll(c.Request().Body)
	if err != nil {
		return echo.NewHTTPError(500, "failed to read request body")
	}

	signature := c.Request().Header.Get("Stripe-Signature")
	if signature == "" {
		return echo.NewHTTPError(400, "missing Stripe-Signature header")
	}

	intent, err := ac.Services.Payments.WebhookHandler(body, signature)
	if err != nil {
		return echo.NewHTTPError(400, err.Error())
	}

	fmt.Println("Received Stripe event:", intent.Type)

	switch intent.Type {
	case stripe.EventTypePaymentIntentSucceeded:
		metadata, err := payments.ParsePurchaseMetadata(intent.Metadata)
		if err != nil {
			return echo.NewHTTPError(400, "invalid metadata in payment intent: "+err.Error())
		}

		if !metadata.Type.IsValid() {
			return echo.NewHTTPError(400, "invalid purchase type in metadata")
		}

		if metadata.Type == payments.PurchaseTypeCourse {
			_, err = ac.Services.DB.EnrollUserInCourse(ctx, repository.EnrollUserInCourseParams{
				UserID:   metadata.UserID,
				CourseID: metadata.CourseID,
			})

			if err != nil {
				return echo.NewHTTPError(500, "failed to enroll user in course")
			}

			msg := notifier.PaymentSuccessMessage(
				intent.ID,
				metadata.UserID,
				metadata.CourseID,
				intent.Amount,
			)

			go ac.Services.Notifications.SendMessage(msg)

			return c.String(200, "User enrolled successfully in course")
		}

		return echo.NewHTTPError(400, "unsupported purchase type")

	case stripe.EventTypePaymentIntentPaymentFailed:
		msg := notifier.PaymentIntentFailedMessage(intent.ID)
		go ac.Services.Notifications.SendMessage(msg)

		return c.String(200, "Payment intent failed, notification sent")

	// For unhandled event types, we can just return a 200 OK response
	default:
		return c.NoContent(200)
	}
}

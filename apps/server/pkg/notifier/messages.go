package notifier

import (
	"fmt"
)

/*
Returns a human-readable success payment message:

e.g.:

[💵 Payments]
User with ID 123 has successfully completed payment with intent pi_123456789 for course with ID 456 (US$ 99.99)
*/
func PaymentSuccessMessage(intentId string, userId, courseId int32, intentAmount int64) string {
	return fmt.Sprintf(
		"**[💵 Payments]\nUser with ID %d has successfully completed payment with intent %s for course with ID %d (US$ %.2f)",
		userId, intentId, courseId, float64(intentAmount)/100,
	)
}

/*
Returns a human-readable message when a payment intent is created:

e.g.:

[💵 Payments]
User with ID 123 has successfully created a payment with intent pi_123456789 for course with ID 456 (US$ 99.99)
*/
func PaymentIntentCreatedMessage(intentId string, userId, courseId int32, intentAmount int64) string {
	return fmt.Sprintf(
		"[💵 Payments]\nUser with ID %d has successfully created a payment with intent %s for course with ID %d (US$ %.2f)",
		userId, intentId, courseId, float64(intentAmount)/100,
	)
}

/*
Returns a human-readable message when a payment intent is cancelled:

e.g.:

[💵 Payments]
Payment with intent pi_123456789 has been cancelled.
*/
func PaymentIntentCancelledMessage(intentId string) string {
	return fmt.Sprintf(
		"[💵 Payments]\nPayment with intent %s has been cancelled.",
		intentId,
	)
}

/*
Returns a human-readable message when a payment intent fails:

e.g.:

[💵 Payments]
Payment with intent pi_123456789 has failed.
*/
func PaymentIntentFailedMessage(intentId string) string {
	return fmt.Sprintf(
		"[💵 Payments]\nPayment with intent %s has failed.",
		intentId,
	)
}

/*
Returns a human-readable message when a course is created:

e.g.:

[📚 Courses]
Course with ID 123 and name 'Go Programming' has been created successfully.
*/
func CourseCreatedMessage(courseId int32, courseName string) string {
	return fmt.Sprintf(
		"[📚 Courses]\nCourse with ID %d and name '%s' has been created successfully.",
		courseId, courseName,
	)
}

/*
Returns a human-readable message when a user watches a video:

e.g.:

[🎬 Videos]
User with ID 123 is watching video with ID 456 and name 'Go basics'.
*/
func VideoWatchedMessage(videoId int32, videoName string, userId int32) string {
	return fmt.Sprintf(
		"[🎬 Videos]\nUser with ID %d is watching video with ID %d and name '%s'.",
		userId, videoId, videoName,
	)
}

/*
Returns a human-readable message when a video is created:

e.g.:

[🎬 Videos]
Video with ID 456 and name 'Go basics' has been created successfully.
*/
func VideoCreatedMessage(videoId int32, videoName string) string {
	return fmt.Sprintf(
		"[🎬 Videos]\nVideo with ID %d and name '%s' has been created successfully.",
		videoId, videoName,
	)
}

/*
Returns a human-readable message when a new user registers:

e.g.:

[👥 Users]
New user registered with ID 123 and email 'john@doe.com'.
*/
func NewUserRegisteredMessage(userId int32, userEmail string) string {
	return fmt.Sprintf(
		"[👥 Users]\nNew user registered with ID %d and email '%s'.",
		userId, userEmail,
	)
}

/*
Returns a human-readable message when a user is promoted to admin:

e.g.:

[👥 Users]
User with email 'john@doe.com' has been promoted to admin.
*/
func UserPromotedToAdminMessage(userEmail string) string {
	return fmt.Sprintf(
		"[👥 Users]\nUser with email '%s' has been promoted to admin.",
		userEmail,
	)
}

/*
Returns a human-readable message when a user is promoted to admin:

e.g.:

[👥 Users]
Admin with email 'john@doe.com' has been demoted to user.
*/
func AdminDemotedToUserMessage(userEmail string) string {
	return fmt.Sprintf(
		"[👥 Users]\nAdmin with email '%s' has been demoted to user.",
		userEmail,
	)
}

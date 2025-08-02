package handlers

import (
	"database/sql"
	"errors"
	"fmt"
	db "server/internal/db"
	repository "server/internal/db/generated"

	"server/internal/mappers"
	"server/internal/types"
	"server/pkg/enums"
	"server/pkg/notifier"
	"time"

	"github.com/labstack/echo/v4"
)

func ListUserCourses(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	user, err := ac.Services.DB.FindUserByID(ctx, ac.UserID)
	if err != nil {
		return echo.NewHTTPError(500, "failed to retrieve user.")
	}

	courses, err := ac.Services.DB.ListUserCourses(ctx, user.ID)
	if err != nil {
		return echo.NewHTTPError(500, "failed to retrieve courses.")
	}

	if courses == nil {
		courses = []int32{}
	}

	return c.JSON(200, map[string]interface{}{
		"courses": courses,
	})
}

func ListAllCourses(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	pagination, err := db.NewPagination(c)
	if err != nil {
		return err
	}

	courses, err := ac.Services.DB.ListAllCourses(ctx, repository.ListAllCoursesParams{
		Limit:  pagination.Limit,
		Offset: pagination.Offset(),
	})

	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			fmt.Println("Error retrieving courses:", err)
			return echo.NewHTTPError(500, "failed to retrieve courses.")
		}
	}

	count, err := ac.Services.DB.CountAllCourses(ctx)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			fmt.Println("Error counting courses:", err)
			return echo.NewHTTPError(500, "failed to count courses.")
		}
	}

	if courses == nil {
		courses = []repository.ListAllCoursesRow{}
	}

	return c.JSON(200, map[string]interface{}{
		"courses": mappers.BuildAllCourseWithTags(courses),
		"pagination": map[string]interface{}{
			"total":  count,
			"limit":  pagination.Limit,
			"page":   pagination.Page,
			"offset": pagination.Offset(),
		},
	})
}

func ListCourses(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	pagination, err := db.NewPagination(c)
	if err != nil {
		return err
	}

	courses, err := ac.Services.DB.ListPublishedCourses(ctx, repository.ListPublishedCoursesParams{
		Limit:  pagination.Limit,
		Offset: pagination.Offset(),
	})

	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			fmt.Println("Error retrieving courses:", err)
			return echo.NewHTTPError(500, "failed to retrieve courses.")
		}
	}

	count, err := ac.Services.DB.CountPublishedCourses(ctx)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			fmt.Println("Error counting courses:", err)
			return echo.NewHTTPError(500, "failed to count courses.")
		}
	}

	if courses == nil {
		courses = []repository.ListPublishedCoursesRow{}
	}

	return c.JSON(200, map[string]interface{}{
		"courses": mappers.BuildCourseWithTags(courses),
		"pagination": map[string]interface{}{
			"total":  count,
			"limit":  pagination.Limit,
			"page":   pagination.Page,
			"offset": pagination.Offset(),
		},
	})
}

func ListCourseVideos(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	slug := ac.Param("slug")

	course, err := ac.Services.DB.FindCourseBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve course")
		}

		return echo.NewHTTPError(404, "course not found")
	}

	enrollment, err := ac.Services.DB.FindCourseEnrollment(ctx, repository.FindCourseEnrollmentParams{
		UserID:   ac.UserID,
		CourseID: course.ID,
	})
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to check course enrollment")
		}

		return echo.NewHTTPError(403, "you are not enrolled in this course")
	}

	videos, err := ac.Services.DB.ListCourseVideos(ctx, enrollment.CourseID)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve course videos.")
		}
	}

	if videos == nil {
		videos = []repository.Video{}
	}

	return c.JSON(200, map[string]interface{}{
		"videos": videos,
	})
}

func ListAllCourseVideos(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	pagination, err := db.NewPagination(c)
	if err != nil {
		return err
	}

	slug := ac.QueryParam("slug")

	course, err := ac.Services.DB.FindCourseBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve course")
		}
		return echo.NewHTTPError(404, "course not found")
	}

	videos, err := ac.Services.DB.ListAllCourseVideos(ctx, repository.ListAllCourseVideosParams{
		Limit:    pagination.Limit,
		Offset:   pagination.Offset(),
		CourseID: course.ID,
	})

	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			fmt.Println("Error retrieving videos:", err)
			return echo.NewHTTPError(500, "failed to retrieve videos.")
		}
	}

	count, err := ac.Services.DB.CountAllCourseVideos(ctx, course.ID)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to count videos.")
		}

		count = 0
	}

	if videos == nil {
		videos = []repository.Video{}
	}

	return c.JSON(200, map[string]interface{}{
		"videos": videos,
		"pagination": map[string]interface{}{
			"total":  count,
			"limit":  pagination.Limit,
			"page":   pagination.Page,
			"offset": pagination.Offset(),
		},
	})
}

func Watch(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	slug := ac.Param("slug")

	variants, err := ac.Services.DB.FindVideoBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve video")
		}

		return echo.NewHTTPError(404, "video not found")
	}

	if len(variants) == 0 {
		return echo.NewHTTPError(404, "video not found")
	}

	if variants[0].Video.Status != string(enums.VideoPublished) {
		return echo.NewHTTPError(403, "this video is not available for public viewing")
	}

	_, err = ac.Services.DB.FindCourseEnrollment(ctx, repository.FindCourseEnrollmentParams{
		UserID:   ac.UserID,
		CourseID: variants[0].Video.CourseID,
	})
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to check course enrollment")
		}

		return echo.NewHTTPError(403, "you are not allowed to watch this video")
	}

	video, err := mappers.BuildWatchableVideo(variants, ac.Services.AWS)
	if err != nil {
		return echo.NewHTTPError(500, "failed to build watchable video")
	}

	go ac.Services.Notifications.SendMessage(notifier.VideoWatchedMessage(
		video.ID,
		video.Title,
		ac.UserID,
	))

	return c.JSON(200, map[string]interface{}{
		"video": video,
	})
}

func CreateCourse(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	body := &CreateCourseRequest{}
	if err := c.Bind(&body); err != nil {
		return echo.NewHTTPError(400, "invalid course data")
	}

	newCourse, err := ac.Services.DB.CreateCourse(ctx, repository.CreateCourseParams{
		AuthorID:    ac.UserID,
		Title:       body.Title,
		Description: &body.Description,
		Slug:        body.Slug,
		Thumbnail:   &body.Thumbnail,
		Price:       body.Price,
		Technology:  body.Technology,
		PreviewUrl:  "",
	})
	if err != nil {
		fmt.Println("Error creating course:", err)
		return echo.NewHTTPError(500, "failed to create course")
	}

	_, err = ac.Services.DB.AddTagsToCourse(ctx, repository.AddTagsToCourseParams{
		CourseID: newCourse.ID,
		Column1:  body.Tags,
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to add tags to course")
	}

	tags, err := ac.Services.DB.ListCourseTags(ctx, newCourse.ID)
	if err != nil {
		return echo.NewHTTPError(500, "failed to retrieve course tags")
	}

	courseTags := make([]mappers.CourseTag, len(tags))
	for i, tag := range tags {
		courseTags[i] = mappers.CourseTag{
			CourseTag: tag.CourseTag,
			TagName:   tag.Tag.Name,
		}
	}

	course := mappers.CourseWithTags{
		Course: newCourse,
		Tags:   courseTags,
	}

	go ac.Services.Notifications.SendMessage(notifier.CourseCreatedMessage(
		course.ID,
		course.Title,
	))

	return c.JSON(201, map[string]interface{}{
		"course": course,
	})
}

func DeleteCourse(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	slug := ac.Param("slug")

	course, err := ac.Services.DB.FindCourseBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve course")
		}

		return echo.NewHTTPError(404, "course not found")
	}

	err = ac.Services.DB.UpdateCourseStatusByID(ctx, repository.UpdateCourseStatusByIDParams{
		Status: string(enums.CourseArchived),
		ID:     course.ID,
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to delete course")
	}

	return c.JSON(200, map[string]interface{}{
		"message": "Course deleted successfully",
	})
}

func PubUnpubCourse(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	if ac.Role != enums.RoleAdmin {
		return echo.NewHTTPError(403, "you are not allowed to publish courses")
	}

	slug := ac.Param("slug")
	status := enums.CourseStatus(c.QueryParam("status"))
	if !status.IsValid() {
		return echo.NewHTTPError(400, "invalid course status")
	}

	if status == enums.CourseArchived {
		return echo.NewHTTPError(400, "use DELETE method to archive a course")
	}

	course, err := ac.Services.DB.FindCourseBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve course")
		}

		return echo.NewHTTPError(404, "course not found")
	}

	err = ac.Services.DB.UpdateCourseStatusByID(ctx, repository.UpdateCourseStatusByIDParams{
		Status: string(status),
		ID:     course.ID,
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to publish course")
	}

	return c.JSON(200, map[string]interface{}{
		"message": "Course " + string(status) + " successfully",
	})
}

func PubUnpubVideo(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	if ac.Role != enums.RoleAdmin {
		return echo.NewHTTPError(403, "you are not allowed to publish videos")
	}

	slug := ac.Param("slug")
	status := enums.VideoStatus(c.QueryParam("status"))
	if !status.IsValid() {
		return echo.NewHTTPError(400, "invalid video status")
	}

	if status == enums.VideoArchived {
		return echo.NewHTTPError(400, "use DELETE method to archive a video")
	}

	_, err := ac.Services.DB.FindVideoBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve video")
		}

		return echo.NewHTTPError(404, "video not found")
	}

	err = ac.Services.DB.UpdateVideoStatusBySlug(ctx, repository.UpdateVideoStatusBySlugParams{
		Status: string(status),
		Slug:   slug,
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to publish video")
	}

	return c.JSON(200, map[string]interface{}{
		"message": "Video " + string(status) + " successfully",
	})
}

func CreateVideo(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	if ac.Role != enums.RoleAdmin {
		return echo.NewHTTPError(403, "you are not allowed to create videos")
	}

	body := &CreateVideoRequest{}
	if err := c.Bind(&body); err != nil {
		return echo.NewHTTPError(400, "invalid video data")
	}

	course, err := ac.Services.DB.FindCourseByID(ctx, body.CourseID)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve course")
		}
		return echo.NewHTTPError(404, "course not found")
	}

	video, err := ac.Services.DB.CreateVideo(ctx, repository.CreateVideoParams{
		CourseID:    course.ID,
		Title:       body.Title,
		Slug:        body.Slug,
		Description: &body.Description,
		Thumbnail:   &body.Thumbnail,
		Duration:    &body.Duration,
		Status:      string(enums.VideoDraft),
	})
	if err != nil {
		fmt.Println("Error creating video:", err)
		return echo.NewHTTPError(500, "failed to create video")
	}

	go ac.Services.Notifications.SendMessage(notifier.VideoCreatedMessage(
		video.ID,
		video.Title,
	))

	return c.JSON(201, map[string]interface{}{
		"message": "Video created successfully. You can now create variants for this video.",
		"video":   video,
	})
}

func CreateVideoVariant(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	if ac.Role != enums.RoleAdmin {
		return echo.NewHTTPError(403, "you are not allowed to create video variants")
	}

	body := &CreateVideoVariantRequest{}
	if err := c.Bind(&body); err != nil {
		return echo.NewHTTPError(400, "invalid video variant data")
	}

	video, err := ac.Services.DB.FindVideoByID(ctx, body.VideoID)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve video")
		}
		return echo.NewHTTPError(404, "video not found")
	}

	// Generate S3 key
	key := fmt.Sprintf("videos/%d_%s.%s", video.ID, body.Quality, body.Format)

	variant, err := ac.Services.DB.CreateVideoVariant(ctx, repository.CreateVideoVariantParams{
		VideoID: video.ID,
		Quality: body.Quality,
		Format:  &body.Format,
		Key:     key,
	})
	if err != nil {
		fmt.Println("Error creating video variant:", err)
		return echo.NewHTTPError(500, "failed to create video variant")
	}

	err = ac.Services.DB.UpdateVideoDurationByID(ctx, repository.UpdateVideoDurationByIDParams{
		ID:       video.ID,
		Duration: &body.Duration,
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to update video duration")
	}

	// Presign URL for upload
	uploadURL, err := ac.Services.AWS.GetPresignPutURL(key, 15*time.Minute)
	if err != nil {
		return echo.NewHTTPError(500, "failed to generate upload URL")
	}

	return c.JSON(201, map[string]interface{}{
		"message": "Video variant created successfully. Please upload the video to the provided URL.",
		"url":     uploadURL,
		"variant": variant,
	})
}

func DeleteVideo(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := ac.Request().Context()

	if ac.Role != enums.RoleAdmin {
		return echo.NewHTTPError(403, "you are not allowed to delete videos")
	}

	slug := ac.Param("id")

	_, err := ac.Services.DB.FindVideoBySlug(ctx, slug)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to retrieve video")
		}

		return echo.NewHTTPError(404, "video not found")
	}

	err = ac.Services.DB.UpdateVideoStatusBySlug(ctx, repository.UpdateVideoStatusBySlugParams{
		Status: string(enums.VideoArchived),
		Slug:   slug,
	})
	if err != nil {
		return echo.NewHTTPError(500, "failed to delete video")
	}

	return c.JSON(200, map[string]interface{}{
		"message": "Video deleted successfully",
	})
}

type CreateVideoVariantRequest struct {
	VideoID  int32  `json:"videoId"`
	Format   string `json:"format"`
	Quality  string `json:"quality"`
	Duration int32  `json:"duration"`
}

type CreateVideoRequest struct {
	CourseID    int32  `json:"courseId"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Thumbnail   string `json:"thumbnail"`
	Slug        string `json:"slug"`
	Duration    int32  `json:"duration"`
}

type CreateCourseRequest struct {
	Title       string   `json:"title" validate:"required"`
	Description string   `json:"description" validate:"required"`
	Slug        string   `json:"slug" validate:"required"`
	Thumbnail   string   `json:"thumbnail" validate:"required"`
	Price       int32    `json:"price" validate:"required"`
	Technology  string   `json:"technology" validate:"required"`
	Tags        []string `json:"tags" validate:"required"`
}

-- name: FindCourseByID :one
SELECT * FROM courses
WHERE id = sqlc.arg(id) LIMIT 1;

-- name: FindCourseBySlug :one
SELECT * FROM courses
WHERE slug = sqlc.arg(slug) LIMIT 1;

-- name: FindVideoByID :one
SELECT *
FROM videos
WHERE videos.id = sqlc.arg(id);

-- name: FindVideoBySlug :many
SELECT 
    sqlc.embed(videos),
    sqlc.embed(video_variants)
FROM videos
LEFT JOIN video_variants ON video_variants.video_id = videos.id
WHERE videos.slug = sqlc.arg(slug);

-- name: ListPublishedCourses :many
SELECT 
    sqlc.embed(courses),
    sqlc.embed(course_tags),
    sqlc.embed(tags)
FROM courses
JOIN course_tags ON course_tags.course_id = courses.id
JOIN tags ON tags.id = course_tags.tag_id
WHERE courses.status = 'published'
ORDER BY courses.created_at DESC
LIMIT $1 OFFSET $2;

-- name: ListAllCourses :many
SELECT 
    sqlc.embed(courses),
    sqlc.embed(course_tags),
    sqlc.embed(tags)
FROM courses
JOIN course_tags ON course_tags.course_id = courses.id
JOIN tags ON tags.id = course_tags.tag_id
WHERE courses.status != 'archived'
ORDER BY courses.created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountAllCourses :one
SELECT COUNT(*) AS count
FROM courses
WHERE courses.status != 'archived';

-- name: CountPublishedCourses :one
SELECT COUNT(*) AS count
FROM courses
WHERE courses.status = 'published';

-- name: ListCourseVideos :many
SELECT videos.*
FROM
    courses
JOIN videos ON videos.course_id = courses.id
WHERE courses.id = sqlc.arg(course_id) AND videos.status = 'published'
ORDER BY videos.created_at DESC;

-- name: ListAllCourseVideos :many
SELECT * from videos
WHERE course_id = sqlc.arg(course_id) AND status != 'archived'
ORDER BY created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountAllCourseVideos :one
SELECT COUNT(*) AS count
FROM videos
WHERE course_id = sqlc.arg(course_id) AND status != 'archived';

-- name: ListCourseTags :many
SELECT 
    sqlc.embed(course_tags),
    sqlc.embed(tags)
FROM course_tags
JOIN tags ON tags.id = course_tags.tag_id
WHERE course_tags.course_id = sqlc.arg(course_id);

-- name: ListUserCourses :many
SELECT course_id
FROM course_enrollments
WHERE course_enrollments.user_id = sqlc.arg(user_id)
ORDER BY course_enrollments.created_at DESC;

-- name: EnrollUserInCourse :one
INSERT INTO course_enrollments (
    user_id,
    course_id
) VALUES (
    sqlc.arg(user_id),
    sqlc.arg(course_id)
) RETURNING *;

-- name: FindCourseEnrollment :one
SELECT * FROM course_enrollments
WHERE user_id = sqlc.arg(user_id) AND course_id = sqlc.arg(course_id);

-- name: CreateCourse :one
INSERT INTO courses (
    title,
    description,
    slug,
    thumbnail,
    author_id,
    price,
    technology,
    preview_url
) VALUES (
    sqlc.arg(title),
    sqlc.arg(description),
    sqlc.arg(slug),
    sqlc.arg(thumbnail),
    sqlc.arg(author_id),
    sqlc.arg(price),
    sqlc.arg(technology),
    sqlc.arg(preview_url)
) RETURNING *;

-- name: AddTagsToCourse :one
WITH new_tags AS (
  INSERT INTO tags (name)
  SELECT unnest($1::text[])
  ON CONFLICT (name) DO NOTHING
  RETURNING id, name
),
existing_tags AS (
  SELECT id, name FROM tags WHERE name = ANY($1::text[])
),
all_tags AS (
  SELECT id FROM new_tags
  UNION
  SELECT id FROM existing_tags
),
inserted_links AS (
  INSERT INTO course_tags (course_id, tag_id)
  SELECT $2, id FROM all_tags
  ON CONFLICT (course_id, tag_id) DO NOTHING
)
SELECT 1;

-- name: CreateVideo :one
INSERT INTO videos (
    title,
    description,
    thumbnail,
    course_id,
    status,
    duration,
    slug
) VALUES (
    sqlc.arg(title),
    sqlc.arg(description),
    sqlc.arg(thumbnail),
    sqlc.arg(course_id),
    sqlc.arg(status),
    sqlc.arg(duration),
    sqlc.arg(slug)
) RETURNING *;

-- name: CreateVideoVariant :one
INSERT INTO video_variants (
    video_id,
    quality,
    key,
    format
) VALUES (
    sqlc.arg(video_id),
    sqlc.arg(quality),
    sqlc.arg(key),
    sqlc.arg(format)
) RETURNING *;

-- name: FindVideoVariant :one
SELECT *
FROM video_variants
WHERE video_id = sqlc.arg(video_id) AND quality = sqlc.arg(quality);


-- name: UpdateVideoStatusBySlug :exec
UPDATE videos
SET
    status = sqlc.arg(status),
    updated_at = NOW()
WHERE slug = sqlc.arg(slug);

-- name: UpdateCourseStatusByID :exec
UPDATE courses
SET
    status = sqlc.arg(status),
    updated_at = NOW()
WHERE id = sqlc.arg(id);

-- name: UpdateVideoDurationByID :exec
UPDATE videos
SET
    duration = sqlc.arg(duration),
    updated_at = NOW()
WHERE id = sqlc.arg(id);
package mappers

import repository "server/internal/db/generated"

type CourseTag struct {
	repository.CourseTag
	TagName string `json:"name"`
}
type CourseWithTags struct {
	repository.Course
	Tags []CourseTag `json:"tags"`
}

func BuildCourseWithTags(courses []repository.ListPublishedCoursesRow) []CourseWithTags {
	courseMap := make(map[int32]*CourseWithTags)

	for _, row := range courses {
		id := row.Course.ID
		tag := CourseTag{
			CourseTag: row.CourseTag,
			TagName:   row.Tag.Name,
		}

		if cw, ok := courseMap[id]; ok {
			cw.Tags = append(cw.Tags, tag)
		} else {
			courseMap[id] = &CourseWithTags{
				Course: row.Course,
				Tags:   []CourseTag{tag},
			}
		}
	}

	result := make([]CourseWithTags, 0, len(courseMap))
	for _, cw := range courseMap {
		result = append(result, *cw)
	}

	return result
}

func BuildAllCourseWithTags(courses []repository.ListAllCoursesRow) []CourseWithTags {
	courseMap := make(map[int32]*CourseWithTags)

	for _, row := range courses {
		id := row.Course.ID
		tag := CourseTag{
			CourseTag: row.CourseTag,
			TagName:   row.Tag.Name,
		}

		if cw, ok := courseMap[id]; ok {
			cw.Tags = append(cw.Tags, tag)
		} else {
			courseMap[id] = &CourseWithTags{
				Course: row.Course,
				Tags:   []CourseTag{tag},
			}
		}
	}

	result := make([]CourseWithTags, 0, len(courseMap))
	for _, cw := range courseMap {
		result = append(result, *cw)
	}

	return result
}

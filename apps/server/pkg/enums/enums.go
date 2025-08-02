package enums

type OAuthProvider string

const (
	ProviderGoogle  OAuthProvider = "google"
	ProviderDiscord OAuthProvider = "discord"
	ProviderGitHub  OAuthProvider = "github"
)

func (s OAuthProvider) IsValid() bool {
	switch s {
	case ProviderGoogle, ProviderDiscord, ProviderGitHub:
		return true
	}
	return false
}

type UserRole string

const (
	RoleAdmin UserRole = "admin"
	RoleUser  UserRole = "user"
)

func (s UserRole) IsValid() bool {
	switch s {
	case RoleAdmin, RoleUser:
		return true
	}
	return false
}

type UserStatus string

const (
	UserActive   UserStatus = "active"
	UserInactive UserStatus = "inactive"
	UserBanned   UserStatus = "banned"
)

func (s UserStatus) IsValid() bool {
	switch s {
	case UserActive, UserInactive, UserBanned:
		return true
	}
	return false
}

type VideoStatus string

const (
	VideoDraft     VideoStatus = "draft"
	VideoPublished VideoStatus = "published"
	VideoArchived  VideoStatus = "archived"
)

func (s VideoStatus) IsValid() bool {
	switch s {
	case VideoDraft, VideoPublished, VideoArchived:
		return true
	}
	return false
}

type CourseStatus string

const (
	CourseDraft     CourseStatus = "draft"
	CoursePublished CourseStatus = "published"
	CourseArchived  CourseStatus = "archived"
)

func (s CourseStatus) IsValid() bool {
	switch s {
	case CourseDraft, CoursePublished, CourseArchived:
		return true
	}
	return false
}

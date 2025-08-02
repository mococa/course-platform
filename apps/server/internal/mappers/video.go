package mappers

import (
	repository "server/internal/db/generated"
	"server/pkg/aws"
	"time"
)

type VariantWithURL struct {
	repository.VideoVariant
	URL string `json:"url"`
}

type Video struct {
	repository.Video
	Variants []VariantWithURL `json:"variants"`
}

func BuildWatchableVideo(videos []repository.FindVideoBySlugRow, aws *aws.AWS) (*Video, error) {
	video := &Video{
		Video:    videos[0].Video,
		Variants: make([]VariantWithURL, len(videos)),
	}

	maxBuffering := time.Duration(7 * time.Minute)
	videoDuration := time.Duration(*videos[0].Video.Duration) * time.Second

	// presign URL expiration is set to the maximum buffering time plus the video duration
	expiration := maxBuffering + videoDuration

	for i, v := range videos {
		vv := v.VideoVariant

		url, err := aws.GetPresignURL(
			vv.Key,
			expiration,
		)
		if err != nil {
			return nil, err
		}

		video.Variants[i] = VariantWithURL{
			VideoVariant: vv,
			URL:          url,
		}
	}

	return video, nil
}

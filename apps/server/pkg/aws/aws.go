package aws

import (
	"context"
	"errors"
	"os"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

type AWS struct {
	Bucket    string
	S3        *s3.Client
	Presigner *s3.PresignClient
}

func NewAWS(ctx context.Context) (*AWS, error) {
	awsCfg, err := config.LoadDefaultConfig(ctx, config.WithRegion(os.Getenv("AWS_REGION")))
	if err != nil {
		return nil, errors.New("failed to load AWS configuration: " + err.Error())
	}

	s3Client := s3.NewFromConfig(awsCfg)
	presigner := s3.NewPresignClient(s3Client)
	bucket := os.Getenv("S3_BUCKET")
	if bucket == "" {
		return nil, errors.New("S3_BUCKET environment variable is not set")
	}

	return &AWS{
		S3:        s3Client,
		Bucket:    bucket,
		Presigner: presigner,
	}, nil
}

/*
Generates a pre-signed URL for an S3 object with the specified key and expiry duration,
returning the temporary "public" object URL and an error if any.
*/
func (a *AWS) GetPresignURL(key string, expiry time.Duration) (string, error) {
	req, err := a.Presigner.PresignGetObject(context.TODO(), &s3.GetObjectInput{
		Bucket: aws.String(a.Bucket),
		Key:    aws.String(key),
	}, s3.WithPresignExpires(expiry))

	if err != nil {
		return "", err
	}

	return req.URL, nil
}

/*
Generates a pre-signed URL for uploading an object to S3 with the specified key and expiry duration,
returning the temporary "public" upload URL and an error if any.
*/
func (a *AWS) GetPresignPutURL(key string, expiry time.Duration) (string, error) {
	req, err := a.Presigner.PresignPutObject(context.TODO(), &s3.PutObjectInput{
		Bucket: aws.String(a.Bucket),
		Key:    aws.String(key),
	}, s3.WithPresignExpires(expiry))
	if err != nil {
		return "", err
	}

	return req.URL, nil
}

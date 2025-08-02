package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
)

func generateRandomString(length int) (string, error) {
	b := make([]byte, length)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}

func generateCodeChallenge(verifier string) string {
	hash := sha256.Sum256([]byte(verifier))
	return base64.RawURLEncoding.EncodeToString(hash[:])
}

func googleParser() UserParserFunc {
	return func(accessToken string, data map[string]interface{}) (OAuthUserInfo, error) {
		id, ok := data["sub"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid user ID")
		}

		email, ok := data["email"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid email")
		}

		name, ok := data["name"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid name")
		}

		picture, ok := data["picture"].(string)
		if !ok {
			picture = ""
		}

		return OAuthUserInfo{
			ID:      id,
			Email:   email,
			Name:    name,
			Picture: picture,
		}, nil
	}
}

func discordParser() UserParserFunc {
	return func(accessToken string, data map[string]interface{}) (OAuthUserInfo, error) {
		verified, ok := data["verified"].(bool)
		if !ok || !verified {
			return OAuthUserInfo{}, errors.New("user not verified")
		}

		id, ok := data["id"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid user ID")
		}

		email, ok := data["email"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid email")
		}

		picture := ""
		avatar, ok := data["avatar"].(string)
		if ok {
			picture = fmt.Sprintf("https://cdn.discordapp.com/avatars/%s/%s.webp", id, avatar)
		}

		name, ok := data["username"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid username")
		}

		return OAuthUserInfo{
			ID:      id,
			Email:   email,
			Name:    name,
			Picture: picture,
		}, nil
	}
}

func githubParser() UserParserFunc {
	return func(accessToken string, data map[string]interface{}) (OAuthUserInfo, error) {
		id, ok := data["id"].(float64)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid user ID")
		}

		email, ok := data["email"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid email")
		}

		name, ok := data["name"].(string)
		if !ok {
			return OAuthUserInfo{}, errors.New("invalid name")
		}

		picture, ok := data["avatar_url"].(string)
		if !ok {
			picture = ""
		}

		return OAuthUserInfo{
			ID:      string(int(id)), // Convert float64 to string
			Email:   email,
			Name:    name,
			Picture: picture,
		}, nil
	}
}

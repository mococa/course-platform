package auth

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"server/pkg/enums"
	"strings"
	"time"
)

const (
	stateCookieKey        = "oauth-state"
	codeVerifierCookieKey = "oauth-code-verifier"
	cookieExpiration      = 2 * time.Minute
)

type OAuthProvider = enums.OAuthProvider

type OAuthUserInfo struct {
	ID      string `json:"id"`      // Unique user ID from the provider
	Email   string `json:"email"`   // User's email address
	Name    string `json:"name"`    // User's full name
	Picture string `json:"picture"` // Optional user profile picture URL
}

type UserParserFunc func(accessToken string, data map[string]interface{}) (OAuthUserInfo, error)

type OAuthClientTokens struct {
	ClientID     string
	ClientSecret string
}

type OAuthURLs struct {
	Auth  string // URL to initiate OAuth flow, returning a code
	Token string // URL to exchange code for token
	User  string // URL to fetch user info from the token
}

type OAuthClient struct {
	Provider     OAuthProvider
	ClientID     string
	ClientSecret string
	Scopes       []string
	URLs         OAuthURLs
	UserParser   UserParserFunc
	RedirectURL  string
}

type OAuthClientConfig struct {
	Provider   OAuthProvider
	Tokens     OAuthClientTokens
	Scopes     []string
	URLs       OAuthURLs
	UserParser UserParserFunc
}

type OAuthConfig struct {
	Name   OAuthProvider
	Tokens OAuthClientTokens
}

type CookieSetter func(name, value string, expiration time.Duration)
type CookieGetter func(name string) (string, error)

// NewOAuthClient constructs a new OAuthClient.
func NewOAuthClient(cfg *OAuthClientConfig) *OAuthClient {
	return &OAuthClient{
		Provider:     cfg.Provider,
		ClientID:     cfg.Tokens.ClientID,
		ClientSecret: cfg.Tokens.ClientSecret,
		Scopes:       cfg.Scopes,
		UserParser:   cfg.UserParser,
		RedirectURL:  fmt.Sprintf("%s%s/%s", os.Getenv("BASE_URL"), os.Getenv("OAUTH_REDIRECT_URI_BASE"), cfg.Provider),
		URLs:         cfg.URLs,
	}
}

func getClientConfig(name string) *OAuthClientConfig {
	switch name {
	case "google":
		return &OAuthClientConfig{
			Scopes: []string{
				"https://www.googleapis.com/auth/userinfo.profile",
				"https://www.googleapis.com/auth/userinfo.email",
			},
			URLs: OAuthURLs{
				Auth:  "https://accounts.google.com/o/oauth2/auth",
				Token: "https://oauth2.googleapis.com/token",
				User:  "https://www.googleapis.com/oauth2/v3/userinfo",
			},
			UserParser: googleParser(),
		}
	case "discord":
		return &OAuthClientConfig{
			Scopes: []string{"identify", "email"},
			URLs: OAuthURLs{
				Auth:  "https://discord.com/api/oauth2/authorize",
				Token: "https://discord.com/api/oauth2/token",
				User:  "https://discord.com/api/users/@me",
			},
			UserParser: discordParser(),
		}
	case "github":
		return &OAuthClientConfig{
			Scopes: []string{"read:user", "user:email"},
			URLs: OAuthURLs{
				Auth:  "https://api.github.com/login/oauth/authorize",
				Token: "https://api.github.com/login/oauth/access_token",
				User:  "https://api.github.com/user",
			},
			UserParser: githubParser(),
		}
	default:
		return nil
	}
}

func NewOAuthCfg(cfg *OAuthConfig) *OAuthClientConfig {
	client := getClientConfig(string(cfg.Name))
	if client == nil {
		panic("unsupported OAuth provider: " + string(cfg.Name))
	}

	return &OAuthClientConfig{
		Provider:   cfg.Name,
		Tokens:     cfg.Tokens,
		Scopes:     client.Scopes,
		URLs:       client.URLs,
		UserParser: client.UserParser,
	}
}

/*
Generates the authorization URL for the OAuth flow.
It also sets cookies for state and code verifier to be used later.
It uses the provided CookieSetter function to set cookies in the HTTP response.
*/
func (o *OAuthClient) CreateAuthURL(setCookie CookieSetter) (string, error) {
	state, err := generateRandomString(64)
	if err != nil {
		return "", err
	}

	codeVerifier, err := generateRandomString(64)
	if err != nil {
		return "", err
	}

	setCookie(stateCookieKey, state, cookieExpiration)
	setCookie(codeVerifierCookieKey, codeVerifier, cookieExpiration)

	challenge := generateCodeChallenge(codeVerifier)

	u, err := url.Parse(o.URLs.Auth)
	if err != nil {
		return "", err
	}

	q := u.Query()
	q.Set("client_id", o.ClientID)
	q.Set("redirect_uri", o.RedirectURL)
	q.Set("response_type", "code")
	q.Set("scope", strings.Join(o.Scopes, " "))
	q.Set("state", state)
	q.Set("code_challenge_method", "S256")
	q.Set("code_challenge", challenge)
	u.RawQuery = q.Encode()

	return u.String(), nil
}

/*
Fetches user information using the provided authorization code and state.
It validates the state against a cookie to prevent CSRF attacks.
It retrieves the access token using the code and code verifier, then fetches user info from the provider's user endpoint.
*/
func (o *OAuthClient) FetchUser(code, state string, getCookie CookieGetter) (OAuthUserInfo, error) {
	storedState, err := getCookie(stateCookieKey)
	if err != nil || storedState != state {
		return OAuthUserInfo{}, errors.New("invalid state")
	}

	codeVerifier, err := getCookie(codeVerifierCookieKey)
	if err != nil {
		return OAuthUserInfo{}, errors.New("invalid code verifier")
	}

	accessToken, tokenType, err := o.fetchToken(code, codeVerifier)
	if err != nil {
		return OAuthUserInfo{}, err
	}

	req, _ := http.NewRequest("GET", o.URLs.User, nil)
	req.Header.Set("Authorization", fmt.Sprintf("%s %s", tokenType, accessToken))

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return OAuthUserInfo{}, err
	}

	defer resp.Body.Close()

	raw := map[string]interface{}{}
	if err := json.NewDecoder(resp.Body).Decode(&raw); err != nil {
		return OAuthUserInfo{}, err
	}

	return o.UserParser(accessToken, raw)
}

func (o *OAuthClient) fetchToken(code, codeVerifier string) (string, string, error) {
	data := url.Values{}
	data.Set("code", code)
	data.Set("redirect_uri", o.RedirectURL)
	data.Set("grant_type", "authorization_code")
	data.Set("client_id", o.ClientID)
	data.Set("client_secret", o.ClientSecret)
	data.Set("code_verifier", codeVerifier)

	req, _ := http.NewRequest("POST", o.URLs.Token, bytes.NewBufferString(data.Encode()))
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("Accept", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", "", err
	}
	defer resp.Body.Close()

	var tokenResp struct {
		AccessToken string `json:"access_token"`
		TokenType   string `json:"token_type"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&tokenResp); err != nil {
		return "", "", err
	}
	if tokenResp.AccessToken == "" {
		// log the response for debugging
		body, _ := io.ReadAll(resp.Body)
		fmt.Printf("Error fetching token: %s\nResponse: %s\n", err.Error(), body)

		return "", "", errors.New("invalid token response")
	}

	return tokenResp.AccessToken, tokenResp.TokenType, nil
}

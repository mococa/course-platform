package handlers

import (
	"context"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	repository "server/internal/db/generated"
	"server/internal/types"
	"server/pkg/auth"
	"server/pkg/enums"
	"server/pkg/notifier"
	"strings"
	"time"

	"github.com/labstack/echo/v4"
)

// Redirects user to the oauth provider login screen. Meant to be called
// in a new window (through window.open)
func OAuth(c echo.Context) error {
	ac := c.(*types.AppContext)

	provider := enums.OAuthProvider(ac.Param("provider"))
	if !provider.IsValid() {
		return echo.NewHTTPError(400, "provider is required and must be valid")
	}

	client, ok := ac.Services.Auth.OAuthClients[provider]
	if !ok {
		return echo.NewHTTPError(404, "OAuth provider not found")
	}

	setCookie := func(name, value string, expiration time.Duration) {
		c.SetCookie(&http.Cookie{
			Secure:   true,
			HttpOnly: true,
			Expires:  time.Now().Add(expiration),
			Name:     name,
			Value:    value,
			Path:     "/",
			MaxAge:   int(expiration.Seconds()),
			SameSite: http.SameSiteLaxMode,
		})
	}

	url, err := client.CreateAuthURL(setCookie)
	if err != nil {
		return echo.NewHTTPError(500, "Failed to get redirect URL: "+err.Error())
	}

	return c.Redirect(302, url)
}

// Redirected from oauth login screen. After creating or finding the user
// it sends the token and the user through window.postMessage
func OAuthCallback(c echo.Context) error {
	ac := c.(*types.AppContext)
	ctx := c.Request().Context()

	provider := enums.OAuthProvider(ac.Param("provider"))
	if !provider.IsValid() {
		return echo.NewHTTPError(400, "provider is required and must be valid")
	}

	code := c.QueryParam("code")
	if code == "" {
		return echo.NewHTTPError(400, "code parameter is required")
	}

	state := c.QueryParam("state")
	if state == "" {
		return echo.NewHTTPError(400, "state parameter is required")
	}

	getCookie := func(name string) (string, error) {
		cookie, err := c.Cookie(name)
		if err != nil {
			return "", err
		}
		return cookie.Value, nil
	}

	client, ok := ac.Services.Auth.OAuthClients[provider]
	if !ok {
		return echo.NewHTTPError(404, "OAuth provider not found")
	}

	oauthUser, err := client.FetchUser(code, state, getCookie)
	if err != nil {
		return echo.NewHTTPError(500, "Failed to fetch user information: "+err.Error())
	}

	user, err := ac.Services.DB.FindUserByOAuth(ctx, repository.FindUserByOAuthParams{
		Provider:   string(provider),
		ProviderID: oauthUser.ID,
	})
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return echo.NewHTTPError(500, "failed to find user by oauth account", err.Error())
		}

		user, err = findByEmailOrCreate(ac, ctx, &oauthUser)
		if err != nil {
			return echo.NewHTTPError(500, err.Error())
		}

		_, err = ac.Services.DB.CreateOAuthUser(ctx, repository.CreateOAuthUserParams{
			UserID:     user.ID,
			Provider:   string(provider),
			ProviderID: oauthUser.ID,
		})
		if err != nil {
			return echo.NewHTTPError(500, "failed to associate a new oauth account to this user")
		}
	}

	strUser, err := json.Marshal(user)
	if err != nil {
		return echo.NewHTTPError(500, "failed to stringify user")
	}

	fmt.Println(string(strUser))

	session, err := ac.Sessions.SetSession(user.ID, user.Role)
	if err != nil {
		fmt.Println("Failed to create session token:", err)
		return echo.NewHTTPError(500, "failed to create session token")
	}

	token := "Bearer " + session
	encoded := base64.StdEncoding.EncodeToString(strUser)

	c.Response().Header().Set(echo.HeaderAuthorization, token)
	c.Response().Header().Set("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline';")

	response := fmt.Sprintf(
		strings.ReplaceAll(oauthCallbackHTML, "{{script}}", `
				const data = {
					token: "%s",
					user: JSON.parse(atob("%s"))
				};

				send(data);
		`),
		token,
		encoded,
	)

	return c.HTML(200, response)
}

func Logout(c echo.Context) error {
	ac := c.(*types.AppContext)
	sess := c.Request().Header.Get(echo.HeaderAuthorization)
	ac.Sessions.DeleteSession(sess)
	c.Response().Header().Del(echo.HeaderAuthorization)
	return c.NoContent(http.StatusNoContent)
}

const oauthCallbackHTML = `
<html lang="en">
	<head>
		<meta charset="UTF-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<title>Success</title>
	</head>

	<body>
		<p>Redirecting...</p>

		<script>
			function send(data) {
				if (!window.opener || window.opener.closed) {
					alert("Please close this window and return to the application.");
					window.close();
					return;
				}

				window.opener.postMessage({
					type: "oauth-callback",
					data,
				}, "*");

				setTimeout(() => {
					window.close();
				}, 1000);
			}

			{{script}}
		</script>
	</body>
</html>
`

// findByEmailOrCreate looks for a user by email and creates a new user if not found, based
// on the provided OAuth user information. It returns the user or an error if any operation fails.
func findByEmailOrCreate(ac *types.AppContext, ctx context.Context, oauthUser *auth.OAuthUserInfo) (repository.User, error) {
	user, err := ac.DB.FindUserByEmail(ctx, oauthUser.Email)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return repository.User{}, errors.New("failed to lookup user by email")
		}

		// No user exists => create user
		user, err = ac.DB.CreateUser(ctx, repository.CreateUserParams{
			Name:    oauthUser.Name,
			Email:   oauthUser.Email,
			Picture: oauthUser.Picture,
		})
		if err != nil {
			return repository.User{}, errors.New("failed to create user")
		}

		if user.ID == 1 && user.Role != string(enums.RoleAdmin) {
			go ac.DB.UpdateUserRole(context.Background(), repository.UpdateUserRoleParams{
				Role: string(enums.RoleAdmin),
				ID:   user.ID,
			})

			user.Role = string(enums.RoleAdmin)
		}

		msg := notifier.NewUserRegisteredMessage(user.ID, user.Email)
		go ac.Notifications.SendMessage(msg)
	}

	return user, nil
}

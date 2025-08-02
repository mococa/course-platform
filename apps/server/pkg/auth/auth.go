package auth

import (
	"fmt"
	"server/pkg/enums"

	"github.com/bradfitz/gomemcache/memcache"
)

type Auth struct {
	Sessions     *Sessions                           // Sessions holds the session management functionality
	OAuthClients map[enums.OAuthProvider]OAuthClient // OAuthClients holds the OAuth clients for different providers
}

func NewAuth(memcacheClient *memcache.Client, cfgs ...OAuthConfig) (*Auth, error) {
	err := memcacheClient.Ping()
	if err != nil {
		return nil, err
	}

	sessions := NewSession(memcacheClient)
	oauthClients := make(map[enums.OAuthProvider]OAuthClient)

	for _, cfg := range cfgs {
		missingTokens := cfg.Tokens.ClientID == "" || cfg.Tokens.ClientSecret == ""
		if missingTokens {
			fmt.Println("Skipping OAuth client configuration for", cfg.Name, "due to missing tokens")
			continue
		}

		oauthClients[cfg.Name] = *NewOAuthClient(NewOAuthCfg(&cfg))
	}

	return &Auth{
		Sessions:     sessions,
		OAuthClients: oauthClients,
	}, nil
}

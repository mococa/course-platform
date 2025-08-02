package auth

import (
	"errors"
	"fmt"
	"server/pkg/enums"
	"strconv"
	"strings"
	"time"

	"github.com/bradfitz/gomemcache/memcache"
)

type Session struct {
	UserID int32          `json:"userId"` // Unique identifier for the user (from users table)
	Role   enums.UserRole `json:"role"`   // User's role in the system, e.g., admin, user, etc.
	Token  string         `json:"token"`  // Unique session token for the user (generated randomly)
}

type Sessions struct {
	Memcache *memcache.Client
}

func NewSession(memcacheClient *memcache.Client) *Sessions {
	return &Sessions{
		Memcache: memcacheClient,
	}
}

/*
Removes all sessions for a given user ID.
*/
func (s *Sessions) RemoveUserSessions(userId int32) error {
	key := fmt.Sprintf("#user_sessions:%d", userId)
	item, err := s.Memcache.Get(key)
	if err != nil {
		if errors.Is(err, memcache.ErrCacheMiss) {
			return nil
		}
		return fmt.Errorf("failed to retrieve user sessions: %w", err)
	}

	// If the user has no sessions, we can return early
	if len(item.Value) == 0 {
		return nil
	}

	tokens := strings.Split(string(item.Value), ",")

	// Delete each session token for the user
	for _, token := range tokens {
		sessionKey := "session:" + token
		if err := s.Memcache.Delete(sessionKey); err != nil && !errors.Is(err, memcache.ErrCacheMiss) {
			return fmt.Errorf("failed to delete session %s: %w", token, err)
		}
	}

	// Finally, delete the user sessions key
	return s.Memcache.Delete(key)
}

/*
Sets a new session for a user with the given user ID and role.
*/
func (s *Sessions) SetSession(userId int32, role string) (string, error) {
	token, err := generateRandomString(64)
	if err != nil {
		return "", err
	}

	key := "session:" + token
	value := fmt.Sprintf("#user:%d#role:%s", userId, role)

	err = s.Memcache.Set(&memcache.Item{
		Key:        key,
		Value:      []byte(value),
		Expiration: int32(time.Duration(time.Hour * 24 * 3).Seconds()), // 3 days
	})
	if err != nil {
		return "", err
	}

	// Store the session token in a user-specific key for easy retrieval
	userSessionsKey := fmt.Sprintf("#user_sessions:%d", userId)

	var tokens []string
	// Append token to the user's session list
	existing, err := s.Memcache.Get(userSessionsKey)
	if err != nil {
		if !errors.Is(err, memcache.ErrCacheMiss) {
			return "", fmt.Errorf("failed to retrieve existing user sessions: %w", err)
		}
	} else {
		tokens = strings.Split(string(existing.Value), ",")
	}

	tokens = append(tokens, token)
	s.Memcache.Set(&memcache.Item{
		Key:   userSessionsKey,
		Value: []byte(strings.Join(tokens, ",")),
	})

	return token, nil
}

/*
Retrieves the session for a given token.
*/
func (s *Sessions) GetSession(token string) (*Session, error) {
	key := "session:" + token
	item, err := s.Memcache.Get(key)
	if err != nil {
		return nil, err
	}

	value := string(item.Value)
	return parseSession(value)
}

/*
Deletes the session for a given token.
*/
func (s *Sessions) DeleteSession(token string) error {
	sessionKey := "session:" + token
	return s.Memcache.Delete(sessionKey)
}

/*
UpdateSession updates the session for a given token and user ID,
making it last for 3 more days.
*/
func (s *Sessions) UpdateSession(session *Session) error {
	key := "session:" + session.Token
	value := fmt.Sprintf("#user:%d#role:%s", session.UserID, session.Role)

	return s.Memcache.CompareAndSwap(&memcache.Item{
		Key:        key,
		Value:      []byte(value),
		Expiration: int32(time.Duration(time.Hour * 24 * 3).Seconds()), // 3 days
	})
}

// parses a session string in the format "#user:{userId}#role:{role}"
// and returns a Session struct. If the format is invalid, it returns an error.
func parseSession(session string) (*Session, error) {
	parts := strings.Split(session, "#")
	userId, err := strconv.ParseInt(strings.TrimPrefix(parts[1], "user:"), 10, 32)
	if err != nil {
		return nil, err
	}

	role := enums.UserRole(strings.TrimPrefix(parts[2], "role:"))
	if !role.IsValid() {
		return nil, errors.New("invalid user role")
	}

	return &Session{
		UserID: int32(userId),
		Role:   role,
	}, nil
}

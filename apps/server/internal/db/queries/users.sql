-- name: FindUserByEmail :one
SELECT *
FROM
  users
WHERE
  email = sqlc.arg(email)
LIMIT 1;

-- name: FindUserByID :one
SELECT * FROM users
WHERE id = sqlc.arg(id) LIMIT 1;

-- name: CreateUser :one
INSERT INTO
  users (
    name,
    picture,
    email
) VALUES (
    sqlc.arg(name),
    sqlc.arg(picture),
    sqlc.arg(email)
) RETURNING *;

-- name: CreateOAuthUser :one
INSERT INTO
  oauth_accounts (
    user_id,
    provider,
    provider_id
) VALUES (
    sqlc.arg(user_id),
    sqlc.arg(provider),
    sqlc.arg(provider_id)
) RETURNING *;

-- name: FindOAuthByUserID :one
SELECT * FROM oauth_accounts
WHERE user_id = sqlc.arg(user_id) AND provider = sqlc.arg(provider);

-- name: FindUserByOAuth :one
SELECT u.*
FROM oauth_accounts o
JOIN users u ON u.id = o.user_id
WHERE o.provider = sqlc.arg(provider) AND o.provider_id = sqlc.arg(provider_id)
LIMIT 1;

-- name: UpdateUserRole :exec
UPDATE users
SET
  role = sqlc.arg(role)
WHERE id = sqlc.arg(id);

-- name: ListUsers :many
SELECT * FROM users
ORDER BY created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountUsers :one
SELECT COUNT(*) FROM users;

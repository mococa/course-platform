# Server

Simple monolith server written in [Golang](https://go.dev) for the Course Platform.

## Technologies

- Go
- Echo
- PostgreSQL
- SQLc
- Memcached
- Stripe
- S3
- Docker

## 🚀 Get Started

```bash
# Set up environment variables
cp .env.example .env

# Run the server
npm run start
```

## Features

### 🔒 Auth

- User registration and login through OAuth2: Google, Github and Discord
- Session management with Memcached
- Authorization with roles (Admin, User)

### 🌐 HTTP

- Rate limiting: 5 requests/s
- CORS support
- Timeouted requests: 4s maximum request time
- Echo framework: super quick, minimal and lightweight

### 💵 Payments

- Stripe integration for payments
- Webhook handling for payment events

### 🔔 Notifications

- Notification system for admins through external apps such as Discord, with easy extensibility

### 💾 Database

- SQLc for auto-generated database queries
- PostgreSQL as the database engine with pgx

### 🗃️ Media Storage

- S3 for media storage, with proper authorization and access control: Presigner for generating signed URLs access

## Enhancements for the Future

Despite the server being functional and pretty stable, quick and robust, there are still some enhancements that can be made to improve the overall architecture and functionality:

- [ ] Add tests
- [ ] Add more OAuth2 providers
- [ ] Separate business logic from HTTP handlers
- [ ] Move to a microservices architecture

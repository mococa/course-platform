# Course Platform

This repository contains the Course Platform project, which includes a server, frontend, admin panel, and infrastructure setup. The platform is designed to manage courses, users, and administrative tasks efficiently.

## Apps

### Server

Simple monolith server written in [Golang](https://go.dev) for the Course Platform.

More details can be found in the [server README](apps/server/README.md).

### Frontend

Front-end application for the Course Platform project, built with React and TypeScript using Vite.

More details can be found in the [frontend README](apps/frontend/README.md).

### Admin

Admin platform for the Course Platform project to manage courses, users, and other administrative tasks.

More details can be found in the [admin README](apps/admin/README.md).

### Infrastructure

This directory contains the infrastructure setup for the Course Platform project. It includes configurations and scripts necessary for deploying and managing the application across different environments.

More details can be found in the [infrastructure README](infrastructure/README.md).

## Technologies

- **Server**: Go, Echo, PostgreSQL, SQLc, Memcached, Stripe, S3, Docker
- **Frontend**: React, TypeScript, Vite
- **Admin**: React, TypeScript, Vite
- **Infrastructure**: Pulumi

## Getting Started

To get started with the Course Platform project, follow these steps:

1. Use Node version 20.8.0 or later.
2. Install dependencies with Bun:
```bash
bun install
```
3. Set up the environment variables. For each app, create a `.env` file in the app directory and add the necessary environment variables as specified in the `.env.example` file.
4. Start the apps:
   1. For the server, run the following command to start the server:
```bash
npm run server
```
   2. For the frontend, run the following command to start the development server:
```bash
npm run frontend
```
   3. For the admin panel, run the following command to start the development server:
```bash
npm run admin
```

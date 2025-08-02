package app

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"server/internal/handlers"
	"server/internal/services"
	"syscall"
	"time"

	"server/internal/middlewares"

	"github.com/joho/godotenv"
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
)

func Run() {
	listenAddr := os.Getenv("LISTEN_ADDR")

	ctx := context.Background()
	s, err := services.NewServices(ctx)
	if err != nil {
		log.Fatal("failed to initialize services: ", err)
	}

	e := setupServer(s)

	go func() {
		if err := e.Start(listenAddr); err != nil && !errors.Is(err, http.ErrServerClosed) {
			e.Logger.Fatalf("shutting down the server: %v", err)
		}
	}()

	waitForShutdown(e)
}

func CheckEnv() {
	err := godotenv.Load()
	environment := os.Getenv("ENV")
	development := environment != "production"
	if development && err != nil && environment == "" {
		log.Fatal("Error loading .env file or ENV environment variable is not set.\n")
	}

	envs := []string{
		"LISTEN_ADDR",
		"DATABASE_URI",
		"S3_BUCKET",
		"OAUTH_REDIRECT_URI_BASE",
		"MEMCACHE_ADDR",
		"STRIPE_API_KEY",
		"STRIPE_WEBHOOK_SECRET",
	}

	missing := []string{}
	for _, env := range envs {
		if os.Getenv(env) == "" {
			missing = append(missing, env)
		}
	}

	if len(missing) == 0 {
		return
	}

	errStr := fmt.Sprintf("[FATAL]\nSome required environment variables are not set.\nPlease check your .env file or environment configuration:\n")

	for _, env := range missing {
		errStr += fmt.Sprintf(" - %s\n", env)
	}

	log.Println(errStr)
	log.Fatal(
		"Exiting application due to missing environment variables.\n",
		"Please set the required variables and try again.\n",
		"They are listed in the .env.example file in the root directory and in the end of internal/app/app.go file.\n\n",
	)
}

func setupServer(s *services.Services) *echo.Echo {
	limiter := middleware.NewRateLimiterMemoryStore(5)

	e := echo.New()
	e.Use(
		middleware.CORSWithConfig(middleware.CORSConfig{
			AllowOrigins:     []string{"*"},
			AllowMethods:     []string{echo.GET, echo.POST, echo.PUT, echo.DELETE, echo.OPTIONS},
			AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Admin-Token"},
			ExposeHeaders:    []string{"Content-Length"},
			AllowCredentials: true,
		}),
		middleware.BodyLimit("3M"),
		middlewares.TimeoutMiddleware,
		middleware.RateLimiter(limiter),
		middlewares.WrapAppContext(s),
	)

	// Groups of routes
	public := e.Group("")
	private := e.Group("")
	admin := e.Group("/admin")

	// Apply middlewares
	admin.Use(middlewares.AuthMiddleware(), middlewares.AdminMiddleware())
	private.Use(middlewares.AuthMiddleware())

	// Health check
	public.GET("/", handlers.Hello)
	public.GET("/db", handlers.HelloDB)
	public.GET("/health", func(c echo.Context) error {
		return c.String(200, "OK")
	})

	// Authentication routes
	public.GET("/auth/:provider", handlers.OAuth)
	public.GET("/oauth/callback/:provider", handlers.OAuthCallback)
	public.GET("/logout", handlers.Logout)

	// Admin only routes
	admin.DELETE("/courses/:slug", handlers.DeleteCourse)
	admin.GET(("/courses"), handlers.ListAllCourses)
	admin.GET(("/courses/:slug/videos"), handlers.ListAllCourseVideos)
	admin.GET(("/users"), handlers.ListAllUsers)
	admin.POST("/courses", handlers.CreateCourse)
	admin.POST("/videos", handlers.CreateVideo)
	admin.POST("/videos/variants", handlers.CreateVideoVariant)
	admin.PUT("/videos/:slug", handlers.PubUnpubVideo)
	admin.PUT("/courses/:slug", handlers.PubUnpubCourse)
	admin.PUT("/users/promote", handlers.Promote)
	admin.PUT("/users/demote", handlers.Demote)

	// Course routes
	public.GET("/courses", handlers.ListCourses)
	private.GET("/courses/:slug/videos", handlers.ListCourseVideos)
	private.GET("/user/courses", handlers.ListUserCourses)

	// Videos routes
	private.GET("/videos/:slug/watch", handlers.Watch)

	// Stripe payment routes
	private.POST("/create-payment-intent", handlers.CreatePaymentIntent)
	public.POST("/stripe/webhook", handlers.StripeWebhook)

	return e
}

func waitForShutdown(e *echo.Echo) {
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := e.Shutdown(ctx); err != nil {
		e.Logger.Fatal("Server forced to shutdown: ", err)
	}

	log.Println("Server exited properly")
}

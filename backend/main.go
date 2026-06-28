package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"wedding-backend/handlers"

	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	"github.com/rs/cors"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found; using system environment variables")
	}

	port := envOrDefault("PORT", "3000")
	frontendURL := envOrDefault("FRONTEND_URL", "http://127.0.0.1:5500")
	adminKeyLoaded := "NO"
	if os.Getenv("ADMIN_KEY") != "" {
		adminKeyLoaded = "YES"
	} else {
		log.Println("Warning: ADMIN_KEY is empty")
	}

	router := mux.NewRouter()
	router.HandleFunc("/health", healthHandler).Methods(http.MethodGet)
	router.HandleFunc("/api/message", handlers.GetMessage).Methods(http.MethodGet)
	router.Handle("/api/message", handlers.AdminCheck(http.HandlerFunc(handlers.UpdateMessage))).Methods(http.MethodPut)
	router.HandleFunc("/api/gallery", handlers.GetGallery).Methods(http.MethodGet)
	router.Handle("/api/gallery/{id}", handlers.AdminCheck(http.HandlerFunc(handlers.UpdatePhoto))).Methods(http.MethodPut)
	router.HandleFunc("/api/visits", handlers.LogVisit).Methods(http.MethodPost)
	router.Handle("/api/visits/stats", handlers.AdminCheck(http.HandlerFunc(handlers.GetStats))).Methods(http.MethodGet)
	router.PathPrefix("/assets/").Handler(handlers.ServeAssets()).Methods(http.MethodGet)

	corsHandler := cors.New(cors.Options{
		AllowedOrigins: []string{
			frontendURL,
			"http://127.0.0.1:5500",
			"http://localhost:5500",
		},
		AllowedMethods: []string{
			http.MethodGet,
			http.MethodPost,
			http.MethodPut,
			http.MethodOptions,
		},
		AllowedHeaders: []string{"Content-Type", "x-admin-key"},
	}).Handler(handlers.RateLimiter(router))

	server := &http.Server{
		Addr:         ":" + port,
		Handler:      corsHandler,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		fmt.Printf("Wedding backend (Go) running on port %s\n", port)
		fmt.Printf("Frontend allowed: %s\n", frontendURL)
		fmt.Printf("Admin key loaded: %s\n", adminKeyLoaded)

		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	log.Println("Shutting down wedding backend")
	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("Server shutdown failed: %v", err)
	}
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	handlers.JSONResponse(w, http.StatusOK, map[string]any{
		"status":    "ok",
		"lang":      "go",
		"timestamp": time.Now(),
	})
}

func envOrDefault(key string, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

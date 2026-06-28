package handlers

import (
	"encoding/json"
	"net"
	"net/http"
	"os"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

type ipLimiter struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

var (
	limitersMu sync.Mutex
	limiters   = make(map[string]*ipLimiter)
)

func JSONResponse(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func ErrorResponse(w http.ResponseWriter, status int, message string) {
	JSONResponse(w, status, map[string]any{
		"error": message,
		"code":  status,
	})
}

func AdminCheck(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("x-admin-key") != os.Getenv("ADMIN_KEY") {
			ErrorResponse(w, http.StatusUnauthorized, "Unauthorized")
			return
		}

		next.ServeHTTP(w, r)
	})
}

func RateLimiter(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ip, _, err := net.SplitHostPort(r.RemoteAddr)
		if err != nil {
			ip = r.RemoteAddr
		}

		limiter := getLimiter(ip)
		if !limiter.Allow() {
			ErrorResponse(w, http.StatusTooManyRequests, "Rate limit exceeded")
			return
		}

		next.ServeHTTP(w, r)
	})
}

func getLimiter(ip string) *rate.Limiter {
	limitersMu.Lock()
	defer limitersMu.Unlock()

	now := time.Now()
	cleanupOldLimiters(now)

	entry, exists := limiters[ip]
	if !exists {
		entry = &ipLimiter{
			limiter:  rate.NewLimiter(rate.Every(time.Minute/100), 100),
			lastSeen: now,
		}
		limiters[ip] = entry
	}

	entry.lastSeen = now
	return entry.limiter
}

func cleanupOldLimiters(now time.Time) {
	for ip, entry := range limiters {
		if now.Sub(entry.lastSeen) > 10*time.Minute {
			delete(limiters, ip)
		}
	}
}

package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"
)

func LogVisit(w http.ResponseWriter, r *http.Request) {
	var visit Visit
	if err := json.NewDecoder(r.Body).Decode(&visit); err != nil {
		ErrorResponse(w, http.StatusBadRequest, "Invalid JSON body")
		return
	}

	if strings.TrimSpace(visit.SessionID) == "" {
		ErrorResponse(w, http.StatusBadRequest, "session_id must be a non-empty string")
		return
	}
	if visit.PageReached < 0 || visit.PageReached > 4 {
		ErrorResponse(w, http.StatusBadRequest, "page_reached must be between 0 and 4")
		return
	}
	if visit.Timestamp == "" {
		visit.Timestamp = time.Now().UTC().Format(time.RFC3339)
	}

	dbMu.Lock()
	defer dbMu.Unlock()

	db, err := readDB()
	if err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not read visits")
		return
	}

	db.Visits = append(db.Visits, visit)
	if err := writeDB(db); err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not log visit")
		return
	}

	JSONResponse(w, http.StatusOK, map[string]bool{"success": true})
}

func GetStats(w http.ResponseWriter, r *http.Request) {
	dbMu.RLock()
	defer dbMu.RUnlock()

	db, err := readDB()
	if err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not read visit stats")
		return
	}

	perPage := map[string]int{"1": 0, "2": 0, "3": 0, "4": 0}
	sessions := make(map[string]int)

	for _, visit := range db.Visits {
		if visit.PageReached >= 1 && visit.PageReached <= 4 {
			perPage[fmt.Sprintf("%d", visit.PageReached)]++
		}

		if visit.SessionID != "" && visit.PageReached > sessions[visit.SessionID] {
			sessions[visit.SessionID] = visit.PageReached
		}
	}

	completed := 0
	for _, maxPage := range sessions {
		if maxPage >= 4 {
			completed++
		}
	}

	completionRate := "0%"
	if len(sessions) > 0 {
		completionRate = fmt.Sprintf("%d%%", int(float64(completed)/float64(len(sessions))*100))
	}

	JSONResponse(w, http.StatusOK, map[string]any{
		"total_visits":    len(db.Visits),
		"per_page":        perPage,
		"unique_sessions": len(sessions),
		"completion_rate": completionRate,
	})
}

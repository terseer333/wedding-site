package handlers

import (
	"encoding/json"
	"net/http"
	"os"
	"strings"
	"sync"
)

const dbPath = "db.json"

var dbMu sync.RWMutex

type Message struct {
	Author    string `json:"author"`
	UncleName string `json:"uncle_name"`
	Text      string `json:"text"`
	WrittenOn string `json:"written_on"`
}

type Photo struct {
	ID      int    `json:"id"`
	URL     string `json:"url"`
	Caption string `json:"caption"`
}

type Visit struct {
	SessionID   string `json:"session_id"`
	PageReached int    `json:"page_reached"`
	Timestamp   string `json:"timestamp"`
}

type DB struct {
	Message Message `json:"message"`
	Gallery []Photo `json:"gallery"`
	Visits  []Visit `json:"visits"`
}

func readDB() (DB, error) {
	var db DB
	data, err := os.ReadFile(dbPath)
	if err != nil {
		return db, err
	}

	err = json.Unmarshal(data, &db)
	return db, err
}

func writeDB(db DB) error {
	data, err := json.MarshalIndent(db, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(dbPath, data, 0644)
}

func GetMessage(w http.ResponseWriter, r *http.Request) {
	dbMu.RLock()
	defer dbMu.RUnlock()

	db, err := readDB()
	if err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not read message")
		return
	}

	JSONResponse(w, http.StatusOK, db.Message)
}

func UpdateMessage(w http.ResponseWriter, r *http.Request) {
	var incoming struct {
		Author    *string `json:"author"`
		UncleName *string `json:"uncle_name"`
		Text      *string `json:"text"`
		WrittenOn *string `json:"written_on"`
	}

	if err := json.NewDecoder(r.Body).Decode(&incoming); err != nil {
		ErrorResponse(w, http.StatusBadRequest, "Invalid JSON body")
		return
	}

	if incoming.Text != nil {
		text := strings.TrimSpace(*incoming.Text)
		if text == "" {
			ErrorResponse(w, http.StatusBadRequest, "text must not be empty")
			return
		}
		if len(*incoming.Text) > 5000 {
			ErrorResponse(w, http.StatusBadRequest, "text must be 5000 characters or fewer")
			return
		}
	}

	dbMu.Lock()
	defer dbMu.Unlock()

	db, err := readDB()
	if err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not read message")
		return
	}

	if incoming.Author != nil {
		db.Message.Author = *incoming.Author
	}
	if incoming.UncleName != nil {
		db.Message.UncleName = *incoming.UncleName
	}
	if incoming.Text != nil {
		db.Message.Text = *incoming.Text
	}
	if incoming.WrittenOn != nil {
		db.Message.WrittenOn = *incoming.WrittenOn
	}

	if err := writeDB(db); err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not update message")
		return
	}

	JSONResponse(w, http.StatusOK, map[string]any{
		"success": true,
		"message": db.Message,
	})
}

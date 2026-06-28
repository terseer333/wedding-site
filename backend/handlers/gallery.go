package handlers

import (
	"encoding/json"
	"net/http"
	"sort"
	"strconv"
	"strings"

	"github.com/gorilla/mux"
)

type GalleryPhoto struct {
	ID      int    `json:"id"`
	URL     string `json:"url"`
	Caption string `json:"caption"`
	Src     string `json:"src"`
	Alt     string `json:"alt"`
}

func GetGallery(w http.ResponseWriter, r *http.Request) {
	dbMu.RLock()
	defer dbMu.RUnlock()

	db, err := readDB()
	if err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not read gallery")
		return
	}

	sort.Slice(db.Gallery, func(i, j int) bool {
		return db.Gallery[i].ID < db.Gallery[j].ID
	})

	response := make([]GalleryPhoto, 0, len(db.Gallery))
	for _, photo := range db.Gallery {
		response = append(response, galleryPhotoResponse(r, photo))
	}

	JSONResponse(w, http.StatusOK, response)
}

func UpdatePhoto(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(mux.Vars(r)["id"])
	if err != nil || id < 1 || id > 20 {
		ErrorResponse(w, http.StatusBadRequest, "id must be between 1 and 20")
		return
	}

	var incoming struct {
		URL     string `json:"url"`
		Caption string `json:"caption"`
	}
	if err := json.NewDecoder(r.Body).Decode(&incoming); err != nil {
		ErrorResponse(w, http.StatusBadRequest, "Invalid JSON body")
		return
	}
	if strings.TrimSpace(incoming.URL) == "" {
		ErrorResponse(w, http.StatusBadRequest, "url must be a non-empty string")
		return
	}

	dbMu.Lock()
	defer dbMu.Unlock()

	db, err := readDB()
	if err != nil {
		ErrorResponse(w, http.StatusInternalServerError, "Could not read gallery")
		return
	}

	for i := range db.Gallery {
		if db.Gallery[i].ID == id {
			db.Gallery[i].URL = incoming.URL
			db.Gallery[i].Caption = incoming.Caption

			if err := writeDB(db); err != nil {
				ErrorResponse(w, http.StatusInternalServerError, "Could not update gallery photo")
				return
			}

			JSONResponse(w, http.StatusOK, map[string]any{
				"success": true,
				"photo":   galleryPhotoResponse(r, db.Gallery[i]),
			})
			return
		}
	}

	ErrorResponse(w, http.StatusNotFound, "Photo not found")
}

func ServeAssets() http.Handler {
	return http.StripPrefix("/assets/", http.FileServer(http.Dir("../frontend/assets")))
}

func galleryPhotoResponse(r *http.Request, photo Photo) GalleryPhoto {
	src := photo.URL
	if strings.HasPrefix(photo.URL, "assets/") {
		src = "http://" + r.Host + "/" + photo.URL
	}

	return GalleryPhoto{
		ID:      photo.ID,
		URL:     photo.URL,
		Caption: photo.Caption,
		Src:     src,
		Alt:     photo.Caption,
	}
}

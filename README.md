# Wedding Site - Setup Guide

### Starting the backend (Go)

```bash
cd backend
go mod tidy
go build -o wedding-server .
./wedding-server
```

On Windows:

```powershell
cd backend
go mod tidy
go build -o wedding-server.exe .
wedding-server.exe
```

### Requirements

Go 1.21 or higher installed.

Download from: https://go.dev/dl/

### Hot reload during development (optional)

Install `air`:

```bash
go install github.com/cosmtrek/air@latest
```

Then run:

```bash
air
```

This watches for file changes and restarts automatically.

### Running the frontend

Open `frontend/index.html` with VS Code Live Server or any static file server on port `5500`.

### Updating the wedding message

Send a PUT request to `http://localhost:3000/api/message`

Header: `x-admin-key: wedding-admin-2025`

Body:

```json
{ "text": "Your new message here" }
```

### Adding photos to the gallery

1. Copy your photos into `frontend/assets/gallery/`
2. Name them `1.jpg` through `20.jpg`
3. Captions can be updated via `PUT /api/gallery/:id`

### Changing the puzzle photo

Replace `frontend/assets/images/puzzle-photo.jpg` with a photo of the uncle, keeping the same filename.

### Viewing visit stats

GET `http://localhost:3000/api/visits/stats`

Header: `x-admin-key: wedding-admin-2025`

### Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in your values before deploying.

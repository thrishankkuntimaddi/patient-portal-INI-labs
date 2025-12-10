# Patient Portal

A simple full-stack project to manage medical documents.

## How to Run

### 1. Start the Backend
```bash
cd server
npm install
node index.js
```
The server will run at `http://localhost:3001`.

### 2. Start the Frontend
```bash
cd client
npm install
npm run dev
```
The UI will open at `http://localhost:5173`.

## Architecture
- **Frontend**: React (Vite)
- **Backend**: Node.js + Express
- **Database**: SQLite
- **Storage**: Local filesystem (`server/uploads`)

## API
- `POST /api/documents/upload` - Upload a PDF
- `GET /api/documents` - List files
- `GET /api/documents/:id` - Download file
- `DELETE /api/documents/:id` - Delete file

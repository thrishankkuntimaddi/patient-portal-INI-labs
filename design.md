# Design Document

## 1. Tech Stack Choices

### Frontend: React (Vite)
I decided to use React with Vite for the frontend. React is what I'm most comfortable with for building interactive UIs, and it makes managing the state of the file list and upload status really straightforward. I chose Vite over CRA because it's much faster for development. For styling, I stuck to plain CSS to keep things simple and dependency-free, rather than pulling in a heavy framework like Tailwind for a small project.

### Backend: Node.js with Express
For the backend, I went with Express. It's the standard for Node.js APIs and lets me set up the routes I need (upload, list, delete) very quickly. It also has great middleware like `multer` which I used to handle the multipart form data for file uploads.

### Database: SQLite
Since this is a local application and doesn't need to handle multiple concurrent users right now, I chose SQLite. It’s perfect for this because it doesn't require setting up a separate database server—it just stores everything in a file (`documents.db`). If we were going to production, I'd switch this out, but for a standalone assignment, it keeps the setup easy.

### Scaling for 1,000 Users
If I needed to scale this to support 1,000 users, I would make a few changes:
1.  **Switch to PostgreSQL**: SQLite writes lock the whole database, so for 1,000 users, we'd want a proper client-server database like Postgres to handle concurrency better.
2.  **Cloud Storage**: Storing files on the local disk (`server/uploads`) won't work if we scale to multiple server instances. I'd move the file storage to AWS S3.
3.  **Auth**: Currently there's no login. I'd add authentication (like Auth0 or Passport.js) so users can only see their own files.

## 2. Architecture Overview

The app is split into two parts:
*   **Client (Frontend)**: Runs in the browser, handles the UI.
*   **Server (Backend)**: Runs on port 3001, handles logic and talks to the DB.

**Basic Flow:**
User -> (React App) -> [API Request] -> (Express Server) -> [Read/Write] -> (SQLite DB)
                                                       -> [Save File] -> (Local `uploads/` folder)

## 3. Data Flow

**When a user uploads a file:**
1.  They pick a PDF in the UI.
2.  The frontend wraps it in a `FormData` object and POSTs it to the server.
3.  The server uses `multer` to accept the file and save it to the `server/uploads` folder. I give it a unique name (timestamp) so files don't overwrite each other.
4.  Once the file is on disk, the server writes a row to the SQLite database with the file's original name, its new path, size, and upload time.
5.  Success message is sent back to the frontend, which then re-fetches the list.

**When a user downloads a file:**
1.  User clicks "Download".
2.  The server looks up the file ID in the database to find where it lives on the disk.
3.  It then streams that file back to the browser with the correct headers so it prompts a download.

## 4. Assumptions
*   **Single User**: I assumed this is a personal portal for one patient, so I didn't verify which user owns which file.
*   **PDF Only**: The prompt mentioned uploading PDFs, so I added a check to reject other file types.
*   **Local Run**: I assumed the evaluator will run this locally, so I didn't worry about deployment configs like Docker or environmental variables for this version.

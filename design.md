# Patient Document Portal – Design

## 1. Tech Stack Choices

**Q1. Frontend framework and why?**

I chose **React** (with Vite) for the frontend because:

- It is widely used, easy to reason about with components and hooks.
- Great ecosystem and documentation.
- Simple to create a single-page app with an upload form and list view.

**Q2. Backend framework and why?**

I chose **Express.js** for the backend because:

- Lightweight and minimal.
- Very popular for building REST APIs.
- Simple integration with file upload libraries like `multer`.
- Easy to run locally with Node.js.

**Q3. Database and why?**

I chose **SQLite** because:

- It’s file-based and requires no separate server.
- Perfect for small local apps and assignments.
- Very quick to set up, and integrates easily with Node via `sqlite3`.

**Q4. If I were to support 1,000 users, what changes would I consider?**

- Move from SQLite to a more scalable DB like **PostgreSQL** or **MySQL**.
- Introduce **user authentication** and store which document belongs to which user.
- Store files in a centralized or cloud storage (e.g., S3) instead of local disk.
- Add **pagination** for documents list.
- Add **logging**, better error handling, and monitoring.
- Deploy backend and frontend to a cloud provider with proper load balancing.

---

## 2. Architecture Overview

**High-level flow:**

1. **User (Browser / React app)**  
   - Uploads PDF using a form.  
   - Fetches list of documents.  
   - Downloads / deletes documents by clicking buttons.

2. **Frontend (React)**  
   - Sends HTTP requests to backend:  
     - `POST /documents/upload` with `multipart/form-data`
     - `GET /documents`
     - `GET /documents/:id`
     - `DELETE /documents/:id`

3. **Backend (Express)**  
   - Handles routes and business logic.
   - Uses `multer` to accept PDF uploads and save them under `uploads/`.
   - Uses SQLite DB to store metadata (filename, path, size, created_at).

4. **Database (SQLite)**  
   - Table `documents(id, filename, filepath, filesize, created_at)`.
   - Backend inserts/reads/deletes records.

5. **File Storage**  
   - PDFs are stored in local `uploads/` folder.
   - Download uses the `filepath` stored in DB to send the file.

---

## 3. API Specification

### 1. `POST /documents/upload`

- **Description**: Upload a PDF document.
- **Content-Type**: `multipart/form-data` with field name `file`.

### 2. `GET /documents`

- **Description**: List all uploaded documents.

### 3. `GET /documents/:id`

- **Description**: Download a specific file.

### 4. `DELETE /documents/:id`

- **Description**: Delete a document (DB row + physical file).

---

## 4. Data Flow Description

**What happens when a file is uploaded?**

1. User selects a PDF in the React UI and clicks **Upload**.
2. Frontend sends a `POST /documents/upload` request with `multipart/form-data` (`file` field).
3. Express + Multer:
   - Validates that the file is a PDF.
   - Saves the file in `backend/uploads/` with a unique name.
4. Backend calculates metadata and inserts a row into `documents`.
5. Backend responds with success message and document data.
6. Frontend shows a success message and refreshes the list using `GET /documents`.

**What happens when a file is downloaded?**

1. User clicks **Download** on a file in the UI.
2. Frontend hits `GET /documents/:id`.
3. Backend:
   - Looks up `id` in SQLite.
   - Sends file as a download using `res.download(...)`.
4. Browser downloads the PDF.

---

## 5. Assumptions

- Single user (no authentication).
- Only PDF documents are supported.
- SQLite is sufficient for this small-scale use.
- Application runs on `localhost` for development.

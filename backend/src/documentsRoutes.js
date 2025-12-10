import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import db from "./db.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  }
});

function fileFilter(req, file, cb) {
  if (file.mimetype === "application/pdf" || file.originalname.endsWith(".pdf")) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed"));
  }
}

const upload = multer({ storage, fileFilter });

router.post("/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { originalname, size, path: filepath } = req.file;
    const createdAt = new Date().toISOString();

    const stmt = db.prepare(
      "INSERT INTO documents (filename, filepath, filesize, created_at) VALUES (?, ?, ?, ?)"
    );

    stmt.run(originalname, filepath, size, createdAt, function (err) {
      if (err) {
        console.error("DB insert error:", err);
        return res.status(500).json({ error: "Database error" });
      }

      const insertedId = this.lastID;
      res.json({
        message: "File uploaded successfully",
        document: {
          id: insertedId,
          filename: originalname,
          filesize: size,
          created_at: createdAt
        }
      });
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", (req, res) => {
  db.all(
    "SELECT id, filename, filesize, created_at FROM documents ORDER BY created_at DESC",
    (err, rows) => {
      if (err) {
        console.error("DB select error:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    }
  );
});

router.get("/:id", (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM documents WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error("DB get error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (!row) {
      return res.status(404).json({ error: "Document not found" });
    }

    res.download(row.filepath, row.filename, (downloadErr) => {
      if (downloadErr) {
        console.error("Download error:", downloadErr);
        if (!res.headersSent) {
          res.status(500).json({ error: "Failed to download file" });
        }
      }
    });
  });
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.get("SELECT * FROM documents WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error("DB get error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (!row) {
      return res.status(404).json({ error: "Document not found" });
    }

    fs.unlink(row.filepath, (fsErr) => {
      if (fsErr && fsErr.code !== "ENOENT") {
        console.error("File delete error:", fsErr);
        return res.status(500).json({ error: "Failed to delete file" });
      }

      db.run("DELETE FROM documents WHERE id = ?", [id], function (delErr) {
        if (delErr) {
          console.error("DB delete error:", delErr);
          return res.status(500).json({ error: "Database error" });
        }

        res.json({ message: "Document deleted successfully" });
      });
    });
  });
});

export default router;

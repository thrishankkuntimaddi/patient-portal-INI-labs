const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./database');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Validate file type here as well or in the fileFilter
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// File Filter (PDF only)
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// --- API Endpoints ---

// 1. Upload Document
app.post('/api/documents/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded or invalid file type' });
    }

    const { filename, originalname, path: filepath, size, mimetype } = req.file;

    const sql = `INSERT INTO documents (filename, original_name, filepath, size, mimetype) VALUES (?, ?, ?, ?, ?)`;
    const params = [filename, originalname, filepath, size, mimetype];

    db.run(sql, params, function (err) {
        if (err) {
            console.error('Error inserting into DB:', err);
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
            message: 'File uploaded successfully',
            file: {
                id: this.lastID,
                filename: filename,
                original_name: originalname,
                size: size,
                created_at: new Date()
            }
        });
    });
});

// 2. List Documents
app.get('/api/documents', (req, res) => {
    const sql = `SELECT * FROM documents ORDER BY created_at DESC`;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 3. Download Document
app.get('/api/documents/:id', (req, res) => {
    const sql = `SELECT * FROM documents WHERE id = ?`;
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Document not found' });
        }

        const filePath = path.resolve(row.filepath);
        res.download(filePath, row.original_name, (err) => {
            if (err) {
                // Handle error, but headers might already be sent
                console.error("Error downloading file:", err);
                if (!res.headersSent) {
                    res.status(500).send("Could not download file.");
                }
            }
        });
    });
});

// 4. Delete Document
app.delete('/api/documents/:id', (req, res) => {
    // First get the file path to delete it from disk
    const selectSql = `SELECT * FROM documents WHERE id = ?`;
    db.get(selectSql, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Document not found' });
        }

        // Delete from DB
        const deleteSql = `DELETE FROM documents WHERE id = ?`;
        db.run(deleteSql, [req.params.id], function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            // Delete from FS
            if (fs.existsSync(row.filepath)) {
                fs.unlink(row.filepath, (err) => {
                    if (err) console.error("Error deleting file from disk:", err);
                });
            }

            res.json({ message: 'File deleted successfully', id: req.params.id });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

const express = require('express');
const multer  = require('multer');
const csv     = require('csv-parser');
const fs      = require('fs');
const path    = require('path');
const auth    = require('../middleware/auth');
const router  = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, process.env.UPLOAD_DIR || 'uploads'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`),
});
const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only CSV and Excel files are allowed'));
  },
});

// POST /api/upload
router.post('/', auth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const filePath = req.file.path;
  const ext = path.extname(req.file.originalname).toLowerCase();
  const results = [];
  let columns = [];

  if (ext === '.csv') {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('headers', h => { columns = h; })
      .on('data', row => { if (results.length < 5) results.push(row); })
      .on('end', () => {
        // Count all rows
        let total = 0;
        fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', () => total++)
          .on('end', () => {
            res.json({
              filename: req.file.originalname,
              path: req.file.filename,
              columns,
              total_rows: total,
              preview: results,
              size_bytes: req.file.size,
            });
          });
      })
      .on('error', err => res.status(500).json({ error: err.message }));
  } else {
    // Excel placeholder — use exceljs in production
    res.json({
      filename: req.file.originalname,
      path: req.file.filename,
      message: 'Excel file uploaded. Install exceljs package for full parsing.',
      size_bytes: req.file.size,
    });
  }
});

// DELETE /api/upload/:filename
router.delete('/:filename', auth, (req, res) => {
  const filePath = path.join(process.env.UPLOAD_DIR || 'uploads', req.params.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  fs.unlinkSync(filePath);
  res.json({ message: 'File deleted' });
});

module.exports = router;

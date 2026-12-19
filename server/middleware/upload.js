const multer = require('multer');
const allowed = ['image/jpeg', 'image/png', 'image/webp'];
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => {
    if (allowed.includes(file.mimetype)) return cb(null, true);
    const e = new Error('Only JPG, PNG or WEBP images are allowed'); e.statusCode = 400; cb(e);
  },
});

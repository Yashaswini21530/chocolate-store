const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cloudinary = require('../config/cloudinary');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

exports.uploadImage = (file, folder = 'chocodelight') =>
  new Promise((resolve, reject) => {
    if (cloudinary.isConfigured()) {
      cloudinary.uploader
        .upload_stream({ folder }, (err, r) => (err ? reject(err) : resolve({ url: r.secure_url, publicId: r.public_id })))
        .end(file.buffer);
    } else {
      // Local fallback so the project works without Cloudinary
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[file.mimetype] || '.jpg';
      const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, name), file.buffer);
      resolve({ url: `${process.env.SERVER_URL || 'http://localhost:5000'}/uploads/${name}`, publicId: '' });
    }
  });

exports.deleteImage = async (img) => {
  try {
    if (!img) return;
    if (img.publicId && cloudinary.isConfigured()) await cloudinary.uploader.destroy(img.publicId);
    else if (img.url && img.url.includes('/uploads/')) {
      const f = path.join(UPLOAD_DIR, path.basename(img.url));
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  } catch (e) { console.error('Image delete failed:', e.message); }
};

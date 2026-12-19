exports.notFound = (req, res, next) => { const e = new Error(`Route not found: ${req.originalUrl}`); e.statusCode = 404; next(e); };
exports.errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';
  if (err.name === 'CastError') { status = 400; message = 'Invalid ID or value'; }
  if (err.code === 11000) { status = 400; message = `${Object.keys(err.keyValue || {})[0] || 'Value'} already exists`; }
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  if (err.name === 'MulterError') { status = 400; message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5MB or smaller' : err.message; }
  if (status === 500) console.error(err);
  res.status(status).json({ success: false, message: status === 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message });
};

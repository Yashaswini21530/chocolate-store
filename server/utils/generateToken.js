const jwt = require('jsonwebtoken');
module.exports = (id, type = 'user') => jwt.sign({ id, type }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

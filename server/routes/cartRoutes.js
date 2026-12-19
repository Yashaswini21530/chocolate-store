const r = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/cartController');
r.use(protect);
r.get('/', c.get);
r.put('/', c.replace);
r.delete('/', c.clear);
module.exports = r;

const r = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/wishlistController');
r.use(protect);
r.get('/', c.get);
r.get('/ids', c.ids);
r.post('/:productId', c.toggle);
module.exports = r;

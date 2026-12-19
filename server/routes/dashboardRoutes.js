const r = require('express').Router();
const { adminProtect, allow } = require('../middleware/auth');
r.get('/', adminProtect, allow('dashboard'), require('../controllers/dashboardController').stats);
module.exports = r;

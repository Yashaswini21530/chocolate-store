const { validationResult } = require('express-validator');
module.exports = (req, res, next) => {
  const r = validationResult(req);
  if (r.isEmpty()) return next();
  const e = new Error(r.array().map((x) => x.msg).join(', '));
  e.statusCode = 400;
  next(e);
};

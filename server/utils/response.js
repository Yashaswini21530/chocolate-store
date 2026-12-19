exports.ok = (res, data = null, message = 'Success', status = 200) => res.status(status).json({ success: true, message, data });
exports.paginated = (res, items, page, limit, total) =>
  res.json({ success: true, message: 'Success', data: { items, page, pages: Math.max(1, Math.ceil(total / limit)), total } });

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please log in or start a demo session.' });
  }
  next();
}

module.exports = { requireAuth };

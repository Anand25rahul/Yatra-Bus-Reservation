const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

/**
 * Verifies JWT from Authorization header.
 * Attaches decoded payload to req.user
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return error(res, 'Access denied. No token provided.', 401);

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;   // { id, role: 'admin'|'user', email }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')
      return error(res, 'Session expired. Please login again.', 401);
    return error(res, 'Invalid token.', 401);
  }
}

/**
 * Restrict route to admins only
 */
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin')
    return error(res, 'Access denied. Admins only.', 403);
  next();
}

/**
 * Restrict route to users only
 */
function userOnly(req, res, next) {
  if (req.user?.role !== 'user')
    return error(res, 'Access denied. Users only.', 403);
  next();
}

module.exports = { authMiddleware, adminOnly, userOnly };

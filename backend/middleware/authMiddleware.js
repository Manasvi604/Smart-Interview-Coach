const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');

// ── protect — require a valid JWT ─────────────────────────────────
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No authentication token provided. Please sign in.', 401));
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(new AppError('Authentication token is missing.', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id:    decoded.id,
      email: decoded.email,
      role:  decoded.role || 'user',
    };

    return next();
  } catch (err) {
    return next(err);
  }
};

// ── restrictTo — role-based access control ────────────────────────
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return next(
      new AppError('You do not have permission to perform this action.', 403)
    );
  }
  return next();
};

module.exports = { protect, restrictTo };
const User  = require('../models/User');
const { AppError } = require('../middleware/errorHandler');
const { sendSuccess } = require('../utils/response');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/generateToken');

// ── POST /api/auth/register ────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, jobRole } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const user = await User.create({ name, email, password, jobRole });

    const accessToken  = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return sendSuccess(res, 201, 'Account created successfully!', {
      user: user.toPublic(),
      token: accessToken,
      refreshToken,
    });
  } catch (err) {
    return next(err);
  }
};

// ── POST /api/auth/login ───────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('This account has been deactivated.', 403));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const accessToken  = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return sendSuccess(res, 200, `Welcome back, ${user.name.split(' ')[0]}!`, {
      user: user.toPublic(),
      token: accessToken,
      refreshToken,
    });
  } catch (err) {
    return next(err);
  }
};

// ── POST /api/auth/refresh ─────────────────────────────────────────
exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return next(new AppError('Refresh token is required.', 400));
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      return next(new AppError('Invalid or expired refresh token. Please sign in again.', 401));
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return next(new AppError('User not found or inactive.', 401));
    }

    const accessToken = generateAccessToken(user);

    return sendSuccess(res, 200, 'Token refreshed.', { token: accessToken });
  } catch (err) {
    return next(err);
  }
};

// ── GET /api/auth/profile ──────────────────────────────────────────
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    return sendSuccess(res, 200, 'Profile fetched.', { user: user.toPublic() });
  } catch (err) {
    return next(err);
  }
};

// ── POST /api/auth/logout ──────────────────────────────────────────
exports.logout = async (req, res, next) => {
  // Stateless JWT — client discards the token.
  // Placeholder for token blacklist / refresh-token revocation if added later.
  return sendSuccess(res, 200, 'Logged out successfully.');
};
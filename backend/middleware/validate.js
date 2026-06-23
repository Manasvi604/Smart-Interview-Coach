const { validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map(e => ({
    field:   e.path || e.param,
    message: e.msg,
  }));

  return next(new AppError('Validation failed. Please check the highlighted fields.', 400, errors));
};

module.exports = { validate };
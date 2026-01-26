import { body, validationResult } from 'express-validator';

const validationRules = [
  body('email').trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),

  body('password').trim()
    .notEmpty().withMessage('Password is required')
];

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    req.validationErrors = null;
  } else {
    req.validationErrors = errors.array();
  }

  next();
}

export {
  validationRules,
  validate
}

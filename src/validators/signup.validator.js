import { body, validationResult } from 'express-validator';

const validationRules = [
  body('fullName').trim()
    .notEmpty().withMessage('Name is required'),

  body('email').trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),

  body('password').trim()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be atleast 6 characters long'),

  body('confirmPassword').trim()
    .notEmpty().withMessage('Confirm Password is required')
    .custom((value, { req }) => {
      if (req.body.password !== value) throw new Error('Passwords do not match');

      return true;
    })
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

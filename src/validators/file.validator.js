import { body, validationResult } from 'express-validator';

const folderValidationRules = [
  body('folderName').trim()
    .notEmpty().withMessage("Folder name is required")
    .isLength({ min: 2, max: 50 }).withMessage("Folder name must be between 2 and 50 characters")
    .matches(/^[a-zA-Z0-9_-]+$/).withMessage("Folder name can only contain letters, numbers, underscores, and hyphens"),
];

const fileValidationRules = [
  body('file')
    .custom((value, { req }) => {
      if (!req.file) throw new Error("File is required");
      if (req.file.size > 10 * 1024 * 1024) throw new Error("File size must be less than 10MB");

      return true;
    })
];

const folderValidate = (req, res, next) => {
  const errors = validationResult(req);
  req.validationErrors = errors.isEmpty() ? null : errors.array();
  next();
}

const fileValidate = (req, res, next) => {
  const errors = validationResult(req);
  req.validationErrors = errors.isEmpty() ? null : errors.array();
  next();
}

export {
  folderValidationRules,
  fileValidationRules,
  folderValidate,
  fileValidate
}

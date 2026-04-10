import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validateCandidate = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email address is required')
    .normalizeEmail(),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('address').optional().trim(),
  body('education').optional().trim(),
  body('workExperience').optional().trim(),
];

export function handleValidationErrors(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  next();
}

import { Router } from 'express';
import { uploadResume } from '../middleware/upload';
import {
  validateCandidate,
  handleValidationErrors,
} from '../middleware/validation';
import { addCandidate } from '../controllers/candidateController';

const router = Router();

/**
 * @swagger
 * /api/candidates:
 *   post:
 *     summary: Add a new candidate
 *     description: Creates a new candidate with optional resume upload
 *     tags: [Candidates]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - phone
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               education:
 *                 type: string
 *               workExperience:
 *                 type: string
 *               resume:
 *                 type: string
 *                 format: binary
 *                 description: PDF or DOCX file, max 5MB
 *     responses:
 *       201:
 *         description: Candidate created successfully
 *       400:
 *         description: Validation errors
 *       409:
 *         description: Candidate with this email already exists
 *       500:
 *         description: Internal server error
 */
router.post(
  '/',
  uploadResume,
  validateCandidate,
  handleValidationErrors,
  addCandidate,
);

export default router;

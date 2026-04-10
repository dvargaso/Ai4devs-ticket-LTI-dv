import { Request, Response } from 'express';
import { Candidate } from '@prisma/client';
import { createCandidate } from '../services/candidateService';
import { CreateCandidateDto, CandidateResponse } from '../types/candidate';

type CandidateWithResume = Candidate & { resume: { filename: string } | null };

function toCandidateResponse(candidate: CandidateWithResume): CandidateResponse {
  return {
    id: candidate.id,
    firstName: candidate.firstName,
    lastName: candidate.lastName,
    email: candidate.email,
    phone: candidate.phone,
    address: candidate.address,
    education: candidate.education,
    workExperience: candidate.workExperience,
    resumeFilename: candidate.resume?.filename ?? null,
    createdAt: candidate.createdAt.toISOString(),
    updatedAt: candidate.updatedAt.toISOString(),
  };
}

export async function addCandidate(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const dto: CreateCandidateDto = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      education: req.body.education,
      workExperience: req.body.workExperience,
    };

    const file = req.file
      ? {
          filename: req.file.originalname,
          mimeType: req.file.mimetype,
          data: req.file.buffer,
        }
      : undefined;

    const candidate = await createCandidate(dto, file);
    res.status(201).json({
      message: 'Candidate added successfully',
      data: toCandidateResponse(candidate),
    });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({
        errors: [{ msg: 'A candidate with this email already exists' }],
      });
      return;
    }
    console.error('Error creating candidate:', error);
    res.status(500).json({
      errors: [{ msg: 'Internal server error' }],
    });
  }
}

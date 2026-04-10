import prisma from '../lib/prisma';
import { CreateCandidateDto } from '../types/candidate';
import { Candidate } from '@prisma/client';

export async function createCandidate(
  data: CreateCandidateDto,
  file?: { filename: string; mimeType: string; data: Buffer },
): Promise<Candidate & { resume: { filename: string } | null }> {
  return prisma.candidate.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      address: data.address || null,
      education: data.education || null,
      workExperience: data.workExperience || null,
      ...(file && {
        resume: {
          create: {
            filename: file.filename,
            mimeType: file.mimeType,
            data: file.data,
          },
        },
      }),
    },
    include: {
      resume: { select: { filename: true } },
    },
  });
}

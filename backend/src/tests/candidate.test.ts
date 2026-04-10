import request from 'supertest';
import { app } from '../index';

jest.mock('../lib/prisma', () => ({
  __esModule: true,
  default: {
    candidate: {
      create: jest.fn(),
    },
  },
}));

import prisma from '../lib/prisma';

const mockCreate = prisma.candidate.create as jest.Mock;

const validFields = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '+1234567890',
};

const now = new Date();

function mockCandidateResult(overrides: Record<string, any> = {}) {
  return {
    id: 1,
    ...validFields,
    address: null,
    education: null,
    workExperience: null,
    resume: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('POST /api/candidates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a candidate with required fields only (201)', async () => {
    mockCreate.mockResolvedValue(mockCandidateResult());

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', validFields.firstName)
      .field('lastName', validFields.lastName)
      .field('email', validFields.email)
      .field('phone', validFields.phone);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Candidate added successfully');
    expect(response.body.data.id).toBe(1);
    expect(response.body.data.firstName).toBe('John');
    expect(response.body.data.resumeFilename).toBeNull();
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('should create a candidate with all fields and resume (201)', async () => {
    mockCreate.mockResolvedValue(
      mockCandidateResult({
        address: '123 Main St',
        education: 'BS Computer Science',
        workExperience: '5 years at Acme',
        resume: { filename: 'resume.pdf' },
      }),
    );

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', validFields.firstName)
      .field('lastName', validFields.lastName)
      .field('email', validFields.email)
      .field('phone', validFields.phone)
      .field('address', '123 Main St')
      .field('education', 'BS Computer Science')
      .field('workExperience', '5 years at Acme')
      .attach('resume', Buffer.from('fake-pdf-data'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(201);
    expect(response.body.data.resumeFilename).toBe('resume.pdf');
    expect(response.body.data).not.toHaveProperty('resumeData');
    expect(mockCreate).toHaveBeenCalledTimes(1);

    const createArg = mockCreate.mock.calls[0][0];
    expect(createArg.data.resume).toBeDefined();
    expect(createArg.data.resume.create.filename).toBe('resume.pdf');
  });

  it('should return 400 when required fields are missing', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'John');

    expect(response.status).toBe(400);
    expect(response.body.errors).toBeDefined();
    expect(response.body.errors.length).toBeGreaterThanOrEqual(3);

    const paths = response.body.errors.map((e: any) => e.path);
    expect(paths).toContain('lastName');
    expect(paths).toContain('email');
    expect(paths).toContain('phone');
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid email format', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'John')
      .field('lastName', 'Doe')
      .field('email', 'not-an-email')
      .field('phone', '+1234567890');

    expect(response.status).toBe(400);
    const paths = response.body.errors.map((e: any) => e.path);
    expect(paths).toContain('email');
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('should return 409 for duplicate email', async () => {
    mockCreate.mockRejectedValue({ code: 'P2002' });

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', validFields.firstName)
      .field('lastName', validFields.lastName)
      .field('email', validFields.email)
      .field('phone', validFields.phone);

    expect(response.status).toBe(409);
    expect(response.body.errors[0].msg).toMatch(/already exists/i);
  });

  it('should return 400 for file exceeding 5MB', async () => {
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024);

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', validFields.firstName)
      .field('lastName', validFields.lastName)
      .field('email', validFields.email)
      .field('phone', validFields.phone)
      .attach('resume', largeBuffer, {
        filename: 'big.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(400);
    expect(response.body.errors[0].msg).toMatch(/5MB/i);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('should return 400 for invalid file type', async () => {
    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', validFields.firstName)
      .field('lastName', validFields.lastName)
      .field('email', validFields.email)
      .field('phone', validFields.phone)
      .attach('resume', Buffer.from('text content'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });

    expect(response.status).toBe(400);
    expect(response.body.errors[0].msg).toMatch(/PDF and DOCX/i);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

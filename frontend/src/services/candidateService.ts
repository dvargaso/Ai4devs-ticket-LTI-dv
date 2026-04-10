import { CandidateFormData, ApiSuccessResponse, ApiError } from '../types/candidate';

export class ApiRequestError extends Error {
  errors: ApiError[];

  constructor(errors: ApiError[]) {
    super(errors.map((e) => e.msg).join('. '));
    this.name = 'ApiRequestError';
    this.errors = errors;
  }
}

export async function createCandidate(
  data: CandidateFormData,
): Promise<ApiSuccessResponse> {
  const formData = new FormData();

  formData.append('firstName', data.firstName);
  formData.append('lastName', data.lastName);
  formData.append('email', data.email);
  formData.append('phone', data.phone);

  if (data.address) formData.append('address', data.address);
  if (data.education) formData.append('education', data.education);
  if (data.workExperience) formData.append('workExperience', data.workExperience);
  if (data.resume && data.resume.length > 0) {
    formData.append('resume', data.resume[0]);
  }

  let response: Response;
  try {
    response = await fetch('/api/candidates', {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new ApiRequestError([{ msg: 'Network error. Please check your connection.' }]);
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      errors: [{ msg: 'An unexpected error occurred' }],
    }));
    throw new ApiRequestError(errorData.errors);
  }

  return response.json();
}

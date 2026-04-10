export interface CandidateFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
  resume?: FileList;
}

export interface CandidateResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string | null;
  education: string | null;
  workExperience: string | null;
  resumeFilename: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiError {
  msg: string;
  path?: string;
}

export interface ApiErrorResponse {
  errors: ApiError[];
}

export interface ApiSuccessResponse {
  message: string;
  data: CandidateResponse;
}

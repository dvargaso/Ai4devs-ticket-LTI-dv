import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { CandidateFormData } from '../types/candidate';
import { createCandidate } from '../services/candidateService';

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function AddCandidateForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CandidateFormData>();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [serverError, setServerError] = useState('');

  const { ref: resumeRef, ...resumeRegister } = register('resume', {
    validate: {
      fileType: (files) => {
        if (!files || files.length === 0) return true;
        return (
          ALLOWED_FILE_TYPES.includes(files[0].type) ||
          'Only PDF and DOCX files are allowed'
        );
      },
      fileSize: (files) => {
        if (!files || files.length === 0) return true;
        return (
          files[0].size <= MAX_FILE_SIZE ||
          'File size must not exceed 5MB'
        );
      },
    },
  });

  const onSubmit = async (data: CandidateFormData) => {
    setSuccessMessage('');
    setServerError('');

    try {
      await createCandidate(data);
      setSuccessMessage('Candidate added successfully!');
      reset();
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      if (err?.name === 'ApiRequestError' && err.errors?.length) {
        setServerError(err.errors.map((e: any) => e.msg).join('. '));
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="firstName">First Name *</label>
        <input
          id="firstName"
          type="text"
          aria-required="true"
          aria-invalid={!!errors.firstName}
          aria-describedby={errors.firstName ? 'firstName-error' : undefined}
          {...register('firstName', { required: 'First name is required' })}
        />
        {errors.firstName && (
          <span id="firstName-error" className="field-error" role="alert">
            {errors.firstName.message}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="lastName">Last Name *</label>
        <input
          id="lastName"
          type="text"
          aria-required="true"
          aria-invalid={!!errors.lastName}
          aria-describedby={errors.lastName ? 'lastName-error' : undefined}
          {...register('lastName', { required: 'Last name is required' })}
        />
        {errors.lastName && (
          <span id="lastName-error" className="field-error" role="alert">
            {errors.lastName.message}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          id="email"
          type="email"
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Please enter a valid email address',
            },
          })}
        />
        {errors.email && (
          <span id="email-error" className="field-error" role="alert">
            {errors.email.message}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="phone">Phone *</label>
        <input
          id="phone"
          type="tel"
          aria-required="true"
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? 'phone-error' : undefined}
          {...register('phone', { required: 'Phone number is required' })}
        />
        {errors.phone && (
          <span id="phone-error" className="field-error" role="alert">
            {errors.phone.message}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="address">Address</label>
        <input
          id="address"
          type="text"
          {...register('address')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="education">Education</label>
        <textarea
          id="education"
          rows={3}
          {...register('education')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="workExperience">Work Experience</label>
        <textarea
          id="workExperience"
          rows={3}
          {...register('workExperience')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="resume">Resume (PDF or DOCX, max 5MB)</label>
        <input
          id="resume"
          type="file"
          accept=".pdf,.docx"
          aria-invalid={!!errors.resume}
          aria-describedby={errors.resume ? 'resume-error' : undefined}
          {...resumeRegister}
          ref={(e) => {
            resumeRef(e);
            (fileInputRef as React.MutableRefObject<HTMLInputElement | null>).current = e;
          }}
        />
        {errors.resume && (
          <span id="resume-error" className="field-error" role="alert">
            {errors.resume.message}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Adding...' : 'Add Candidate'}
      </button>
    </form>
  );
}

export default AddCandidateForm;

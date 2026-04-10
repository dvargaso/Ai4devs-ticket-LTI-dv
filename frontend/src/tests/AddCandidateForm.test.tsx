import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import AddCandidateForm from '../components/AddCandidateForm';
import { ApiRequestError } from '../services/candidateService';

jest.mock('../services/candidateService', () => {
  const actual = jest.requireActual('../services/candidateService');
  return {
    ...actual,
    createCandidate: jest.fn(),
  };
});

import { createCandidate } from '../services/candidateService';

const mockCreateCandidate = createCandidate as jest.MockedFunction<typeof createCandidate>;

function renderForm() {
  return render(
    <BrowserRouter>
      <AddCandidateForm />
    </BrowserRouter>,
  );
}

describe('AddCandidateForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form fields', () => {
    renderForm();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/education/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work experience/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/resume/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add candidate/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty required fields on submit', async () => {
    renderForm();
    await userEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/last name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/phone number is required/i)).toBeInTheDocument();
    expect(mockCreateCandidate).not.toHaveBeenCalled();
  });

  it('shows error for invalid email format', async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/email/i), 'not-an-email');
    await userEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    });
    expect(mockCreateCandidate).not.toHaveBeenCalled();
  });

  it('submits successfully with valid data and shows confirmation', async () => {
    mockCreateCandidate.mockResolvedValue({
      message: 'Candidate added successfully',
      data: {
        id: 1,
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        phone: '+1234567890',
        address: null,
        education: null,
        workExperience: null,
        resumeFilename: null,
        createdAt: '2026-04-10T00:00:00.000Z',
        updatedAt: '2026-04-10T00:00:00.000Z',
      },
    });

    renderForm();
    await userEvent.type(screen.getByLabelText(/first name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await userEvent.type(screen.getByLabelText(/phone/i), '+1234567890');
    await userEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/candidate added successfully/i)).toBeInTheDocument();
    });
    expect(mockCreateCandidate).toHaveBeenCalledTimes(1);
  });

  it('shows server error message on failure', async () => {
    mockCreateCandidate.mockRejectedValue(
      new ApiRequestError([{ msg: 'A candidate with this email already exists' }]),
    );

    renderForm();
    await userEvent.type(screen.getByLabelText(/first name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await userEvent.type(screen.getByLabelText(/phone/i), '+1234567890');
    await userEvent.click(screen.getByRole('button', { name: /add candidate/i }));

    await waitFor(() => {
      expect(screen.getByText(/already exists/i)).toBeInTheDocument();
    });
  });
});

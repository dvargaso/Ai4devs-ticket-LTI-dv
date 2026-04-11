```mermaid
sequenceDiagram
    actor User
    participant AddCandidateForm as AddCandidateForm<br/>(React Hook Form)
    participant candidateService as candidateService.ts<br/>createCandidate()
    participant Express as Express Router<br/>POST /api/candidates
    participant uploadResume as uploadResume<br/>(Multer Middleware)
    participant validateCandidate as validateCandidate<br/>(express-validator)
    participant addCandidate as candidateController.ts<br/>addCandidate()
    participant candidateServiceBE as candidateService.ts<br/>createCandidate()
    participant Prisma as Prisma Client
    participant PostgreSQL as PostgreSQL

    User->>AddCandidateForm: Fill form & attach resume
    AddCandidateForm->>AddCandidateForm: Client-side validation<br/>(email format, file type PDF/DOCX, max 5MB)

    alt Validation fails
        AddCandidateForm-->>User: Show inline validation errors
    end

    AddCandidateForm->>candidateService: createCandidate(formData)
    candidateService->>Express: POST /api/candidates<br/>Content-Type: multipart/form-data

    Express->>uploadResume: Process file upload
    uploadResume->>uploadResume: Validate MIME type & size (5MB)

    alt File validation fails
        uploadResume-->>Express: FILE_VALIDATION / LIMIT_FILE_SIZE error
        Express-->>candidateService: 400 Bad Request
        candidateService-->>AddCandidateForm: throw ApiRequestError
        AddCandidateForm-->>User: Show error message
    end

    uploadResume->>validateCandidate: Next middleware
    validateCandidate->>validateCandidate: Validate fields<br/>(firstName, lastName, email, phone)

    alt Field validation fails
        validateCandidate-->>Express: handleValidationErrors - 400
        Express-->>candidateService: 400 Bad Request + errors[]
        candidateService-->>AddCandidateForm: throw ApiRequestError
        AddCandidateForm-->>User: Show validation errors
    end

    validateCandidate->>addCandidate: Next middleware
    addCandidate->>addCandidate: Extract body + file<br/>Build CreateCandidateDto
    addCandidate->>candidateServiceBE: createCandidate(dto, file)

    candidateServiceBE->>Prisma: prisma.candidate.create()
    Prisma->>PostgreSQL: INSERT INTO Candidate + CandidateResume

    alt Duplicate email (P2002)
        PostgreSQL-->>Prisma: Unique constraint violation
        Prisma-->>candidateServiceBE: PrismaClientKnownRequestError
        candidateServiceBE-->>addCandidate: throw error
        addCandidate-->>Express: 409 Conflict
        Express-->>candidateService: 409 duplicate email
        candidateService-->>AddCandidateForm: throw ApiRequestError
        AddCandidateForm-->>User: Show email already exists error
    end

    PostgreSQL-->>Prisma: Created records
    Prisma-->>candidateServiceBE: Candidate + Resume
    candidateServiceBE-->>addCandidate: candidate object
    addCandidate->>addCandidate: toCandidateResponse()
    addCandidate-->>Express: 201 Created (message, candidate)
    Express-->>candidateService: ApiSuccessResponse
    candidateService-->>AddCandidateForm: response.data
    AddCandidateForm->>AddCandidateForm: Reset form
    AddCandidateForm-->>User: Show success message
```
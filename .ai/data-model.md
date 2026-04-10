# Data Model Conventions

## ORM & Database
- **Prisma** ORM with **PostgreSQL** (via Docker Compose)
- Schema file: `backend/prisma/schema.prisma`
- Connection string assembled from env vars in `backend/.env`

## Conventions
- All models include `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt` timestamps
- Primary keys: `id Int @id @default(autoincrement())`
- Use `@unique` on natural identifiers (e.g., email)
- Field naming: camelCase (Prisma default)

## Separation of concerns
- Large binary data (files, documents) goes in a dedicated related table, not inline on the parent model. This avoids loading heavy columns on standard queries. Use one-to-one relations to link them.

## Models

### Candidate
Stores candidate personal and professional information.

| Field | Type | Notes |
|---|---|---|
| id | Int @id autoincrement | PK |
| firstName | String | required |
| lastName | String | required |
| email | String @unique | natural identifier |
| phone | String | required |
| address | String? | optional, free text |
| education | String? | optional, free text |
| workExperience | String? | optional, free text |
| resume | CandidateResume? | one-to-one relation |
| createdAt | DateTime | auto |
| updatedAt | DateTime | auto |

### CandidateResume
Stores uploaded resume file data, separated from Candidate to keep queries lightweight.

| Field | Type | Notes |
|---|---|---|
| id | Int @id autoincrement | PK |
| candidateId | Int @unique | FK to Candidate, one-to-one |
| filename | String | original filename |
| mimeType | String | application/pdf or docx MIME |
| data | Bytes | file content, 5MB max (enforced at app layer) |
| createdAt | DateTime | auto |

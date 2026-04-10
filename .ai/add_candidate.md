As a recruiter,
I want to be able to add candidates to the ATS system,
So that I can manage their information and hiring processes efficiently.

Acceptance Criteria
	1.	Feature accessibility: There must be a clearly visible button or link to add a new candidate from the recruiter dashboard home page.
	2.	Data entry form: When selecting the option to add a candidate, the system must display a form including the required fields to capture the candidate’s information, such as first name, last name, email address, phone number, address, education, and work experience.
	3.	Data validation: The form must validate the entered data to ensure it is complete and correct. For example, the email address must have a valid format, and required fields must not be left blank.
	4.	Document upload: The recruiter must have the option to upload the candidate’s resume in PDF or DOCX format.
	5.	Add confirmation: Once the form is completed and submitted, a confirmation message must appear indicating that the candidate has been successfully added to the system.
	6.	Error handling and exception management: In case of an error, such as a server connection failure, the system must display an appropriate message informing the user of the issue.
	7.	Accessibility and compatibility: The functionality must be accessible and compatible across different devices and web browsers.

## Decisions

- **Education & work experience**: Simple free-text fields, not structured tables with separate entries.
- **Address**: Single free-text field, not broken into street/city/state/zip/country.
- **Resume storage**: Stored in a separate `CandidateResume` table (one-to-one with Candidate) using PostgreSQL `bytea`. 5MB max, PDF and DOCX only. Separated to keep Candidate table lightweight.
- **Authentication**: None for this story. Form is accessible without login.
- **Duplicate detection**: Email is unique per candidate. Submitting a duplicate email returns a 409 error.
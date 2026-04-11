import { test, expect } from '@playwright/test';
import { Client } from 'pg';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const TEST_DB_URL = process.env.TEST_DB_URL!;

async function cleanDB() {
  const client = new Client({ connectionString: TEST_DB_URL });
  await client.connect();
  await client.query(
    'TRUNCATE TABLE "CandidateResume", "Candidate" RESTART IDENTITY CASCADE',
  );
  await client.end();
}

test.beforeEach(async () => {
  await cleanDB();
});

test.describe('Add Candidate', () => {
  test('home page has Add Candidate link that navigates to form', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /add candidate/i }).first().click();
    await expect(page).toHaveURL('/add-candidate');
    await expect(page.getByRole('heading', { name: /add new candidate/i })).toBeVisible();
  });

  test('submit with required fields shows success and resets form', async ({
    page,
  }) => {
    await page.goto('/add-candidate');

    await page.getByLabel(/first name/i).fill('Jane');
    await page.getByLabel(/last name/i).fill('Smith');
    await page.getByLabel(/email/i).fill('jane@example.com');
    await page.getByLabel(/phone/i).fill('+1234567890');

    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(page.getByRole('status')).toHaveText(
      'Candidate added successfully!',
    );
    // Form should be reset
    await expect(page.getByLabel(/first name/i)).toHaveValue('');
  });

  test('submit with all fields and PDF resume shows success', async ({
    page,
  }) => {
    await page.goto('/add-candidate');

    await page.getByLabel(/first name/i).fill('John');
    await page.getByLabel(/last name/i).fill('Doe');
    await page.getByLabel(/email/i).fill('john@example.com');
    await page.getByLabel(/phone/i).fill('+9876543210');
    await page.getByLabel(/address/i).fill('123 Main St');
    await page.getByLabel(/education/i).fill('BS Computer Science');
    await page.getByLabel(/work experience/i).fill('5 years at Acme');

    const resumePath = path.resolve(__dirname, 'fixtures', 'sample.pdf');
    await page.getByLabel(/resume/i).setInputFiles(resumePath);

    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(page.getByRole('status')).toHaveText(
      'Candidate added successfully!',
    );
  });

  test('shows validation errors when required fields are empty', async ({
    page,
  }) => {
    await page.goto('/add-candidate');
    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(page.getByText('First name is required')).toBeVisible();
    await expect(page.getByText('Last name is required')).toBeVisible();
    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Phone number is required')).toBeVisible();
  });

  test('shows error for invalid email format', async ({ page }) => {
    await page.goto('/add-candidate');

    await page.getByLabel(/first name/i).fill('Jane');
    await page.getByLabel(/last name/i).fill('Doe');
    await page.getByLabel(/email/i).fill('not-an-email');
    await page.getByLabel(/phone/i).fill('+1234567890');

    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(
      page.getByText('Please enter a valid email address'),
    ).toBeVisible();
  });

  test('shows error when submitting duplicate email', async ({ page }) => {
    await page.goto('/add-candidate');

    // First submission
    await page.getByLabel(/first name/i).fill('Jane');
    await page.getByLabel(/last name/i).fill('Smith');
    await page.getByLabel(/email/i).fill('dupe@example.com');
    await page.getByLabel(/phone/i).fill('+1234567890');
    await page.getByRole('button', { name: /add candidate/i }).click();
    await expect(page.getByRole('status')).toHaveText(
      'Candidate added successfully!',
    );

    // Second submission with same email (form was reset, fill again)
    await page.getByLabel(/first name/i).fill('John');
    await page.getByLabel(/last name/i).fill('Doe');
    await page.getByLabel(/email/i).fill('dupe@example.com');
    await page.getByLabel(/phone/i).fill('+0000000000');
    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(page.getByRole('alert')).toContainText('already exists');
  });

  test('shows error for invalid file type', async ({ page }) => {
    await page.goto('/add-candidate');

    await page.getByLabel(/first name/i).fill('Jane');
    await page.getByLabel(/last name/i).fill('Smith');
    await page.getByLabel(/email/i).fill('jane@example.com');
    await page.getByLabel(/phone/i).fill('+1234567890');

    await page.getByLabel(/resume/i).setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello world'),
    });

    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(
      page.getByText('Only PDF and DOCX files are allowed'),
    ).toBeVisible();
  });
});

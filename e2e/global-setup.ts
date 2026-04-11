import { Client } from 'pg';
import { execSync } from 'child_process';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const ADMIN_DB_URL = process.env.ADMIN_DB_URL!;
const TEST_DB_URL = process.env.TEST_DB_URL!;

async function globalSetup() {
  const client = new Client({ connectionString: ADMIN_DB_URL });
  await client.connect();

  try {
    await client.query('CREATE DATABASE "LTIdb_test"');
    console.log('Created test database LTIdb_test');
  } catch (err: any) {
    if (err.code === '42P04') {
      // Database already exists — expected on subsequent runs
    } else {
      throw err;
    }
  }

  await client.end();

  // Run Prisma migrations against the test database
  execSync(
    `DATABASE_URL="${TEST_DB_URL}" npx prisma migrate deploy`,
    { cwd: 'backend', stdio: 'inherit' },
  );
}

export default globalSetup;

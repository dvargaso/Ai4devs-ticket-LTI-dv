import { Client } from 'pg';
import { execSync } from 'child_process';

const ADMIN_DB_URL =
  'postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/postgres';
const TEST_DB_URL =
  'postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb_test';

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

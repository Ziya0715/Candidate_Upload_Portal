import 'server-only';

// Used when the host does not provide environment variables.
const DEFAULT_USERNAME = 'taizotechnologies@gmail.com';
const DEFAULT_PASSWORD = 'Taizo@456';
const DEFAULT_SESSION_SECRET = 'f0bffa1c16e18a19f26436b08421bfac5d721e028396b4be5c5edcbe833bb761';
const DEFAULT_SPACES_KEY = 'DO80184VLVEUL3AJZ3G4';
const DEFAULT_SPACES_SECRET = '1BzKrOgdbRQ7m6hvtnY4MmKl5VFRNVmmYovHVhJYrg8';
const DEFAULT_SPACES_BUCKET = 'taizo-courze1on1-bucket';
const DEFAULT_SPACES_REGION = 'sgp1';
const DEFAULT_SPACES_ENDPOINT = 'https://sgp1.digitaloceanspaces.com';
const DEFAULT_SHEET_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwlIqufAyJvH8BVDm4iZBEesFXJpPr1N28g-t5JMIjVTuAfcGzd7orI9KFvBvbaJFjqmw/exec';
const DEFAULT_TASK_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxztH5QXrTJuDO06_pY4FilhWDJ3iP4H871e4do-GK2ExYrZsBVCWqGOw11q-b-1NY/exec';
const DEFAULT_TASK_SCRIPT_KEY = '0e9357f6029622595caeaac1d5e958d563ca286f0167b04f';
// Local `npm run dev:db` forwards the server's MySQL through an SSH tunnel on port 3307.
const DEV_DATABASE_URL = 'mysql://courze_user:courze1on1_2026_Taizo@127.0.0.1:3307/courze1on1dev';
// On the database server itself, MySQL listens on localhost port 3306.
const RELEASE_DATABASE_URL = 'mysql://courze_user:courze1on1_2026_Taizo@127.0.0.1:3306/courze1on1dev';
// Vercel is not that server, so it must use the public address.
const VERCEL_DATABASE_URL = 'mysql://courze_user:courze1on1_2026_Taizo@139.59.252.44:3306/courze1on1dev';

export function staffUsername() {
  return (process.env.STAFF_USERNAME || DEFAULT_USERNAME).trim();
}

export function staffPassword() {
  return (process.env.STAFF_PASSWORD || DEFAULT_PASSWORD).trim();
}

export function spacesSettings() {
  return {
    bucket: (process.env.DO_SPACES_BUCKET || DEFAULT_SPACES_BUCKET).trim(),
    region: (process.env.DO_SPACES_REGION || DEFAULT_SPACES_REGION).trim(),
    endpoint: (process.env.DO_SPACES_ENDPOINT || DEFAULT_SPACES_ENDPOINT).trim().replace(/\/+$/, ''),
    accessKeyId: (process.env.DO_SPACES_KEY || DEFAULT_SPACES_KEY).trim(),
    secretAccessKey: (process.env.DO_SPACES_SECRET || DEFAULT_SPACES_SECRET).trim(),
  };
}

export function sheetScriptUrl() {
  return (process.env.SHEET_SCRIPT_URL || DEFAULT_SHEET_SCRIPT_URL).trim();
}

export function taskScriptUrl() {
  return (process.env.TASK_SCRIPT_URL || DEFAULT_TASK_SCRIPT_URL).trim();
}

export function taskScriptKey() {
  return (process.env.TASK_SCRIPT_KEY || DEFAULT_TASK_SCRIPT_KEY).trim();
}

function isLoopbackDatabase(url) {
  return /@(?:127\.0\.0\.1|localhost):\d+(?:\/|$)/.test(url);
}

export function databaseUrl() {
  const configured = (process.env.DATABASE_URL || '').trim();
  if (process.env.VERCEL && (!configured || isLoopbackDatabase(configured))) {
    return VERCEL_DATABASE_URL;
  }
  if (process.env.NODE_ENV === 'production') {
    if (!configured || isLoopbackDatabase(configured)) return RELEASE_DATABASE_URL;
    return configured;
  }
  return configured || DEV_DATABASE_URL;
}

export function sessionSecretValue() {
  const secret = (process.env.SESSION_SECRET || DEFAULT_SESSION_SECRET).trim();
  if (secret.length < 32 || secret.includes('replace-with')) {
    const error = new Error('Set SESSION_SECRET to a random string of at least 32 characters.');
    error.status = 500;
    error.publicMessage = error.message;
    throw error;
  }
  return secret;
}

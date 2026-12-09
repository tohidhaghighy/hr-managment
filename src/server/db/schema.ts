/** SQLite schema. Statements are idempotent and run on every start. */
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  title            TEXT NOT NULL,
  slug             TEXT NOT NULL UNIQUE,
  category_id      INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  summary          TEXT NOT NULL DEFAULT '',
  description      TEXT NOT NULL,
  responsibilities TEXT NOT NULL DEFAULT '',
  requirements     TEXT NOT NULL DEFAULT '',
  benefits         TEXT NOT NULL DEFAULT '',
  location         TEXT NOT NULL DEFAULT '',
  work_mode        TEXT NOT NULL DEFAULT 'onsite',
  employment_type  TEXT NOT NULL DEFAULT 'full_time',
  experience_level TEXT NOT NULL DEFAULT 'mid',
  salary_min       INTEGER,
  salary_max       INTEGER,
  salary_currency  TEXT NOT NULL DEFAULT 'IRT',
  salary_period    TEXT NOT NULL DEFAULT 'month',
  openings         INTEGER NOT NULL DEFAULT 1,
  status           TEXT NOT NULL DEFAULT 'draft',
  expires_at       TEXT NOT NULL,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_jobs_open ON jobs(status, expires_at);

CREATE TABLE IF NOT EXISTS applications (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id           INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  full_name        TEXT NOT NULL,
  email            TEXT NOT NULL,
  phone            TEXT NOT NULL,
  location         TEXT NOT NULL DEFAULT '',
  current_title    TEXT NOT NULL DEFAULT '',
  years_experience INTEGER,
  linkedin_url     TEXT NOT NULL DEFAULT '',
  portfolio_url    TEXT NOT NULL DEFAULT '',
  expected_salary  TEXT NOT NULL DEFAULT '',
  available_from   TEXT NOT NULL DEFAULT '',
  source           TEXT NOT NULL DEFAULT '',
  cover_letter     TEXT NOT NULL DEFAULT '',
  resume_file      TEXT NOT NULL,
  resume_name      TEXT NOT NULL,
  resume_mime      TEXT NOT NULL,
  resume_size      INTEGER NOT NULL,
  status           TEXT NOT NULL DEFAULT 'new',
  rating           INTEGER,
  notes            TEXT NOT NULL DEFAULT '',
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
`;

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  user_id INTEGER PRIMARY KEY,
  user_name TEXT NOT NULL,
  user_email TEXT NOT NULL UNIQUE,
  user_password_hash TEXT NOT NULL,
  user_password_salt TEXT NOT NULL,
  user_role TEXT NOT NULL DEFAULT 'PET_OWNER' CHECK (user_role IN ('PET_OWNER', 'ADMIN')),
  failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('not'))
);

CREATE TABLE IF NOT EXISTS vets (
  vet_id INTEGER PRIMARY KEY,
  vet_name TEXT NOT NULL,
  vet_spcialilty TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  appointment_id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(users_id) ON DELETE CASCADE,
  vet_id INTEGER NOT NULL REFERENCES vets(vet_id),
  user_pet_name TEXT NOT NULL,
  user_pet_species TEXT NOT NULL,
  appointment_time TEXT NOT NULL,
  appointment_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (appointment_status IN ('PENDING', 'ACCEPTED', 'DECLINED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  review_id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  review_rating INTEGER NOT NULL CEHCK (review_rating BETWEEN 1 and 5),
  review_comment TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

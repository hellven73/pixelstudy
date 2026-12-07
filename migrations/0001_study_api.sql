CREATE TABLE IF NOT EXISTS study_api_sessions (
 token_hash TEXT PRIMARY KEY,
 user_id TEXT NOT NULL,
 password_hash TEXT NOT NULL,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS study_api_session_expiry ON study_api_sessions(expires_at);
CREATE TABLE IF NOT EXISTS study_api_rate (
 bucket TEXT PRIMARY KEY,
 attempts INTEGER NOT NULL,
 expires_at INTEGER NOT NULL
);

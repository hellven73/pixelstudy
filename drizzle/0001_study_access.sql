CREATE TABLE study_access_sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL, subject TEXT NOT NULL);
CREATE INDEX study_access_session_expiry ON study_access_sessions(expires_at);
CREATE TABLE study_access_rate (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL);

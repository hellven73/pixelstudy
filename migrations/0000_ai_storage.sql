CREATE TABLE ai_settings (id INTEGER PRIMARY KEY CHECK (id = 1), value TEXT NOT NULL, updated_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE ai_cache (cache_key TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, payload TEXT NOT NULL, question_count INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX ai_cache_owner_expiry ON ai_cache(owner_hash, expires_at);
--> statement-breakpoint
CREATE TABLE ai_usage (day TEXT NOT NULL, provider TEXT NOT NULL, model TEXT NOT NULL, requests INTEGER NOT NULL DEFAULT 0, successes INTEGER NOT NULL DEFAULT 0, failures INTEGER NOT NULL DEFAULT 0, tokens INTEGER NOT NULL DEFAULT 0, cached_tokens INTEGER NOT NULL DEFAULT 0, duration_ms INTEGER NOT NULL DEFAULT 0, cache_hits INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day, provider, model));
--> statement-breakpoint
CREATE TABLE ai_cooldowns (model TEXT PRIMARY KEY, until_ms INTEGER NOT NULL, reason TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE ai_rate (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE ai_budget (day TEXT PRIMARY KEY, tokens INTEGER NOT NULL DEFAULT 0);

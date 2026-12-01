CREATE TABLE IF NOT EXISTS security_logs (
  log_id INTEGER PRIMARY KEY,
  timestamp TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  event_type TEXT NOT NULL,
  user_id INTEGER,
  ip_address TEXT,
  result TEXT NOT NULL,
  details TEXT
);

CREATE TRIGGER IF NOT EXISTS logs_no_update
BEFORE UPDATE ON security_logs
BEGIN
  SELECT RAISE(ABORT, 'security_logs is only to append');
END;

CREATE TRIGGER IF NOT EXISTS logs_no_delete
BEFORE DELETE ON security_logs
BEGIN
  SELECT RAISE(ABORT, 'security_logs is only to append');
END;

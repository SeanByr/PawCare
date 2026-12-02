const { logsDB } = require("../db/connection");

const insertLog = logsDB.prepare(
  "INSERT INTO security_logs (event_type, user_id, ip_address, result, details) VALUES (?, ?, ?, ?, ?)",
);

const selectRecentLogs = logsDB.prepare(
  "SELECT * FROM security_logs ORDER BY log_id DESC LIMIT ?",
);

function logEvent({ type, userId = null, ip = null, result, details = null }) {
  insertLog.run(
    type,
    userId,
    ip,
    result,
    details ? JSON.stringify(details) : null,
  );
}

function getRecentLogs(limit = 200) {
  return selectRecentLogs.all(limit);
}

module.exports = { logEvent, getRecentLogs };

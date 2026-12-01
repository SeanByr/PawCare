const { logsDB } = require("../db/connection");

const insertLog = logsDB.prepare(
  "INSERT INTO security_logs (event_type, user_id, ip_address, result, details) VALUES (?, ?, ?, ?, ?)",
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

module.exports = { logEvent };

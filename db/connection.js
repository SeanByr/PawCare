// file for setting the connection between the db and the backend.

const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// connection to the main db file
const appDB = new Database(path.join(__dirname, "..", "data", "pawcare.db"));
appDB.pragma("foreign_keys = ON");
appDB.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

// connection to the logs db file
const logsDB = new Database(path.join(__dirname, "..", "data", "logs.db"));
logsDB.exec(fs.readFileSync(path.join(__dirname, "logs-schema.sql"), "utf8"));

module.exports = { appDB, logsDB };

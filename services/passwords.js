// basic setup for the password encryption file
// secure version: gonna use bcrypt as the slow algo
// insecure gonna change this initial setup to use MD5 (fast hashing algo)

function hashPassword(password) {
  return password;
}

function verifyPassword(password, storedHash) {
  return password === storedHash;
}

module.exports = { hashPassword, verifyPassword };

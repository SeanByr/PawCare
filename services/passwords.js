// basic setup for the password encryption file
// secure version: gonna use bcrypt as the slow algo
// insecure gonna change this initial setup to use MD5 (fast hashing algo)

const bcrypt = require("bcrypt");

// salt rounds is teh cost factor, each 1 doubles the hash time, 12 makes the algorithm slow
// to help with brute forcing
const SALT_ROUNDS = 12;

function hashPassword(password) {
  // generate a random salt using crypto.randomBytes
  const salt = bcrypt.genSaltSync(SALT_ROUNDS);
  // returned string contains the salt and the hashed password
  return bcrypt.hashSync(password, salt);
}

function verifyPassword(password, storedHash) {
  //compares the users password input with the hashed storedHash in the db
  return bcrypt.compareSync(password, storedHash);
}

module.exports = { hashPassword, verifyPassword };

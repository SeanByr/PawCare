// im using neovim as my editor and the auto foramtting for some files can be weird

const { appDB } = require("./connection");

// query returns all the vets by their name
function getAllVets() {
  return appDB
    .prepare(
      "SELECT vet_id, vet_name, vet_specialty FROM vets ORDER BY vet_name",
    )
    .all();
}

function getAllReviews() {
  // JOIN pulls in the author's name so the page can show who wrote each review
  return appDB
    .prepare(
      `
    SELECT r.review_id, r.review_rating, r.review_comment, r.created_at, u.user_name
    FROM reviews r JOIN users u ON r.user_id = u.user_id
    ORDER BY r.created_at DESC
  `,
    )
    .all();
}

function getAllAppointments() {
  // Admin view: every booking, with the owner's and vet's names attached
  return appDB
    .prepare(
      `
    SELECT a.*, u.user_name, v.vet_name
    FROM appointments a
    JOIN users u ON a.user_id = u.user_id
    JOIN vets v ON a.vet_id = v.vet_id
    ORDER BY a.appointment_time
  `,
    )
    .all();
}

// the queries above dont need to be modified between the secure and insecure branches in the future,
// so the queries below are the ones that will be modified in the future for their respective branch.

// auth queries
function findUserByEmail(email) {
  // email is passed in as ? to prevent potential SQL injection
  return appDB.prepare("SELECT * FROM users WHERE user_email = ?").get(email);
}
function createUser(name, email, passwordHash) {
  try {
    const result = appDB
      .prepare(
        "INSERT INTO users (user_name, user_email, user_password_hash, user_password_salt) VALUES (?,?,?,?)",
      )
      .run(name, email, passwordHash, "salt");
    return result.lastInsertRowid;
  } catch (err) {
    // the email is a UNIQUE value, so any dups cause an error
    if (err.code == "SQLITE_CONSTRAINT_UNIQUE") return null;
    throw err;
  }
}
function recordFailedLogin(userId) {
  // on the 5th failed attempt, the account is locked for 15 minutes
  // user get another 5 attempts once the locked_until is runs out.
  appDB
    .prepare(
      `
    UPDATE users SET
      locked_until = CASE
        WHEN failed_login_attempts + 1 >= 5
        THEN strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+15 minutes')
        ELSE locked_until
      END,
      failed_login_attempts = CASE
        WHEN failed_login_attempts + 1 >= 5 THEN 0
        ELSE failed_login_attempts + 1
      END
    WHERE user_id = ?
  `,
    )
    .run(userId);
}

function resetFailedLogins(userId) {
  appDB
    .prepare(
      "UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE user_id = ?",
    )
    .run(userId);
}

// appointment queries
function getAppointmentsForUser(userId) {
  // use JOIN to combine the vets and appointments tables
  return appDB
    .prepare(
      `SELECT a.*, v.vet_name FROM appointments a JOIN vets v ON a.vet_id = v.vet_id WHERE a.user_id = ? ORDER BY a.appointment_time`,
    )
    .all(userId);
}
function getAppointmentById(appointmentId, userId) {
  // appointment is only return if it belongs to the user who created it in the first place,
  // "not found" is returned otherwise
  return appDB
    .prepare(
      `
    SELECT a.*, v.vet_name, u.user_name FROM appointments a JOIN vets v 
    ON a.vet_id = v.vet_id JOIN users u ON a.user_id = u.user_id 
    WHERE a.appointment_id = ? AND a.user_id = ?`,
    )
    .get(appointmentId, userId);
}

function createAppointment(userId, vetId, petName, petSpecies, time) {
  const result = appDB
    .prepare(
      `
    INSERT INTO appointments (user_id, vet_id, user_pet_name, user_pet_species, appointment_time)
    VALUES (?,?,?,?,?)`,
    )
    .run(userId, vetId, petName, petSpecies, time);
  return result.lastInsertRowid;
}
function updateAppointmentStatus(appointmentId, status) {
  const result = appDB
    .prepare(
      "UPDATE appointments SET appointment_status = ? WHERE appointment_id = ?",
    )
    .run(status, appointmentId);
  return result.lastInsertRowid;
}

// review queries
function createReview(userId, rating, comment) {
  return null;
}
function deleteReview(reviewId) {
  return false;
}

// user profile queries
function getUserProfile(userId) {
  return null;
}
function updateUserProfile(userId, name, email) {
  return false;
}

// vet queries
function searchVets(term) {
  return appDB
    .prepare(
      "SELECT vet_id, vet_name, vet_specialty FROM vets WHERE vet_name LIKE ? ORDER BY vet_name",
    )
    .all(`%${term}%`);
}

module.exports = {
  getAllVets,
  getAllReviews,
  getAllAppointments,
  findUserByEmail,
  createUser,
  recordFailedLogin,
  resetFailedLogins,
  searchVets,
  getAppointmentsForUser,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  createReview,
  deleteReview,
  getUserProfile,
  updateUserProfile,
};

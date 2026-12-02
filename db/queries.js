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
  return null;
}
function createUser(name, email, passwordHash) {
  return null;
}
function recordFailedLogin(userId) {} // secure: increments the counter and sets locked_until
function resetFailedLogins(userId) {} // will be called after a successful login

// appointment queries
function getAppointmentsForUser(userId) {
  return [];
}
function getAppointmentById(appointmentId, userId) {
  return null;
}

function createAppointment(userId, vetId, petName, petSpecies, time) {
  return null;
}
function updateAppointmentStatus(appointmentId, status) {
  return false;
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
  return [];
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

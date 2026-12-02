const express = require("express");
const queries = require("../db/queries");
const { requireAdmin } = require("../middleware/auth");
const { logEvent, getRecentLogs } = require("../services/logger");

const router = express.Router();

// EVERY /admin URL is admin only, this protects teh routes below
router.use("/admin", requireAdmin);

// dashboard routing
router.get("/admin", (req, res) => {
  const appointments = queries.getAllAppointments();
  res.render("admin/dashboard", {
    title: "Admin",
    pendingCount: appointments.filter((a) => a.appointment_status === "PENDING")
      .length,
    appointmentCount: appointments.length,
    reviewCount: queries.getAllReviews().length,
  });
});

// apointments statuses
router.get("/admin/appointments", (req, res) => {
  res.render("admin/appointments", {
    title: "Manage appointments",
    appointments: queries.getAllAppointments(),
  });
});

router.post("/admin/appointments/:id/status", (req, res) => {
  const admin = req.session.user;
  const appointmentId = parseInt(req.params.id, 10);
  const status = req.body.status;

  if (
    !Number.isInteger(appointmentId) ||
    !["ACCEPTED", "DECLINED"].includes(status)
  ) {
    return res.status(400).render("error", { message: "Invalid request." });
  }

  const updated = queries.updateAppointmentStatus(appointmentId, status);

  // log the admins appointmeent decision
  logEvent({
    type: "ADMIN_APPOINTMENT_STATUS",
    userId: admin.user_id,
    ip: req.ip,
    result: updated ? "success" : "failure",
    details: { appointmentId, status },
  });

  res.redirect("/admin/appointments");
});

// delete review route for teh admin
router.get("/admin/reviews", (req, res) => {
  res.render("admin/reviews", {
    title: "Manage reviews",
    reviews: queries.getAllReviews(),
  });
});

router.post("/admin/reviews/:id/delete", (req, res) => {
  const admin = req.session.user;
  const reviewId = parseInt(req.params.id, 10);

  if (!Number.isInteger(reviewId)) {
    return res.status(400).render("error", { message: "Invalid request." });
  }

  const deleted = queries.deleteReview(reviewId);

  logEvent({
    type: "ADMIN_REVIEW_DELETE",
    userId: admin.user_id,
    ip: req.ip,
    result: deleted ? "success" : "failure",
    details: { reviewId },
  });

  // Always go to a fixed page. Redirecting to the Referer header would let
  // an attacker control where the admin gets sent (an open redirect)
  res.redirect("/admin/reviews");
});

// logs routing for the admin
router.get("/admin/logs", (req, res) => {
  res.render("admin/logs", { title: "Security logs", logs: getRecentLogs() });
});

module.exports = router;

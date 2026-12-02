const express = require("express");
const queries = require("../db/queries");
const { requireLogin } = require("../middleware/auth");
const { logEvent } = require("../services/logger");

const router = express.Router();

const SPECIES = ["Dog", "Cat", "Rabbit", "Bird", "Reptile", "Other"];

// only logged in users ('PET_OWNER') can view this page.
router.use("/appointments", requireLogin);

// list all the current logged in users appointments
router.get("/appointments", (req, res) => {
  const appointments = queries.getAppointmentsForUser(req.session.user.user_id);
  res.render("appointments", { title: "My appointments", appointments });
});

// booking appointments
router.get("/appointments/book", (req, res) => {
  res.render("book", {
    title: "Book an appointment",
    vets: queries.getAllVets(),
    species: SPECIES,
    error: null,
  });
});

router.post("/appointments/book", (req, res) => {
  const user = req.session.user;
  const vetId = parseInt(req.body.vetId, 10);
  const petName = (req.body.petName || "").trim();
  const petSpecies = req.body.petSpecies;
  const time = req.body.appointmentTime;

  // only checks formatting
  const validVet = queries.getAllVets().some((v) => v.vet_id === vetId);
  const inFuture = time && new Date(time) > new Date();

  if (
    !validVet ||
    !petName ||
    petName.length > 50 ||
    !SPECIES.includes(petSpecies) ||
    !inFuture
  ) {
    return res.render("book", {
      title: "Book an appointment",
      vets: queries.getAllVets(),
      species: SPECIES,
      error: "fill in every field and choose a date and time.",
    });
  }

  // assign appointmentId to users inputs once valid
  const appointmentId = queries.createAppointment(
    user.user_id,
    vetId,
    petName,
    petSpecies,
    time,
  );

  // log if the appointment was successfully craeted or not
  if (!appointmentId) {
    logEvent({
      type: "APPOINTMENT_CREATE",
      userId: user.user_id,
      ip: req.ip,
      result: "failure",
    });
    return res.render("book", {
      title: "Book an appointment",
      vets: queries.getAllVets(),
      species: SPECIES,
      error: "Could not book the appointment.",
    });
  }

  logEvent({
    type: "APPOINTMENT_CREATE",
    userId: user.user_id,
    ip: req.ip,
    result: "success",
    details: { appointmentId },
  });
  res.redirect("/appointments");
});

// view appointments by id
router.get("/appointments/:id", (req, res) => {
  const user = req.session.user;
  const appointmentId = parseInt(req.params.id, 10);

  // secure version getAppointmentById only returns the row if it belongs to this user
  // insecure will ignores user.user_id, so changing the id in the URL shows anyone's booking
  const appointment = Number.isInteger(appointmentId)
    ? queries.getAppointmentById(appointmentId, user.user_id)
    : null;

  // logs if the appointment the user entered was not found
  if (!appointment) {
    logEvent({
      type: "APPOINTMENT_VIEW",
      userId: user.user_id,
      ip: req.ip,
      result: "denied",
      details: { appointmentId: req.params.id },
    });
    return res
      .status(404)
      .render("error", { message: "Appointment not found." });
  }

  res.render("appointment", { title: "Appointment", appointment });
});

module.exports = router;

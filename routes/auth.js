const express = require("express");
const queries = require("../db/queries");
const { hashPassword, verifyPassword } = require("../services/passwords");
const { logEvent } = require("../services/logger");

const router = express.Router();

// register routing
router.get("/register", (req, res) => {
  res.render("register", { title: "Register", error: null });
});

router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  // checks that nothing was left blank
  if (!name || !email || !password) {
    return res.render("register", {
      title: "Register",
      error: "All fields are required.",
    });
  }

  // createUser returns the new users id, or null if it failed, like if the email is already being used
  const userId = queries.createUser(name, email, hashPassword(password));

  if (!userId) {
    logEvent({
      type: "REGISTER",
      ip: req.ip,
      outcome: "failure",
      details: { email },
    });
    return res.render("register", {
      title: "Register",
      error: "Could not create account.",
    });
  }

  // log success if registration succedded
  logEvent({
    type: "REGISTER",
    userId,
    ip: req.ip,
    outcome: "success",
    details: { email },
  });
  res.redirect("/login");
});

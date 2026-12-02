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
      result: "failure",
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
    result: "success",
    details: { email },
  });
  res.redirect("/login");
});

// login routing
router.get("/login", (req, res) => {
  res.render("login", { title: "Login", error: null });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = queries.findUserByEmail(email);

  // secure implementation will need to following: check user.locked_until here and refuse login while the account is locked

  if (!user || !verifyPassword(password, user.user_password_hash)) {
    if (user) queries.recordFailedLogin(user.user_id);

    // insecure version: add the password to details here
    logEvent({
      type: "LOGIN",
      userId: user ? user.user_id : null,
      ip: req.ip,
      result: "failure",
      details: { email },
    });

    // same generic message whether the email or the password was wrong
    // insecure version should have something like: "No account with that email"
    return res.render("login", {
      title: "Login",
      error: "Invalid email or password.",
    });
  }

  queries.resetFailedLogins(user.user_id);

  req.session.user = {
    user_id: user.user_id,
    user_name: user.user_name,
    user_role: user.user_role,
  };

  logEvent({
    type: "LOGIN",
    userId: user.user_id,
    ip: req.ip,
    result: "success",
    details: { email },
  });
  res.redirect("/");
});

// logout routing
// destroy the users session
router.post("/logout", (req, res) => {
  const userId = req.session.user ? req.session.user.user_id : null;

  // destroy the session on the server, so the old cookie stops working
  req.session.destroy(() => {
    logEvent({ type: "LOGOUT", userId, ip: req.ip, outcome: "success" });
    res.redirect("/");
  });
});

module.exports = router;

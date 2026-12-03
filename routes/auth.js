const express = require("express");
const queries = require("../db/queries");
const { hashPassword, verifyPassword } = require("../services/passwords");
const { logEvent } = require("../services/logger");

const router = express.Router();

// fake DUMMY_HASH used as a throwaway for even when an email doesnt exist as to not show
// potential attakers that the email they entered is a real email. because if it compare with the verifyPassword function the
// response time will be too quick also tell attackers that the email is or isnt real.
const DUMMY_HASH = hashPassword("this-a-dummy-hash-" + Date.now());

const GENERIC_OUTPUT = "Invalid email or password";

// register routing
router.get("/register", (req, res) => {
  res.render("register", { title: "Register", error: null });
});

router.post("/register", (req, res) => {
  const name = (req.body.name || "").trim();
  // makes two email with the same character but different cases the same e.g., Sean@gmail == sean@gmail
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";

  // checks that nothing was left blank
  if (
    !name ||
    name.length > 50 ||
    !email ||
    password.length < 8 ||
    password.length > 72
  ) {
    return res.render("register", {
      title: "Register",
      error:
        "All fields are required and password must be between 8 and 72 characters!",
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

router.post("/login", (req, res, next) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";
  const user = queries.findUserByEmail(email);

  // secure implementation will need to following: check user.locked_until here and refuse login while the account is locked
  // locked accounts are refused before password is compared, once 15 min timeout is completed
  // users can then enter enter a password again.

  if (user && user.locked_until && new Date(user.locked_until) > new Date()) {
    logEvent({
      type: "LOGIN",
      userId: user.user_id,
      ip: req.ip,
      result: "locked",
      details: { email },
    });
    // the same message as a wrong password as to not reveal account existence
    return res.render("login", { title: "Login", error: GENERIC_OUTPUT });
  }

  // always compare user password regardless if the email exists or not to keep the timing the same as a normal hash comparison
  const passwordOk = verifyPassword(
    password,
    user ? user.user_password_hash : DUMMY_HASH,
  );

  if (!user || !passwordOk) {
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
      error: GENERIC_OUTPUT,
    });
  }

  queries.resetFailedLogins(user.user_id);

  // create a new session upon login
  req.session.regenerate((err) => {
    if (err) return next(err);

    // only what the page needs, never provide the user password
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
});

// logout routing
// destroy the users session
router.post("/logout", (req, res) => {
  const userId = req.session.user ? req.session.user.user_id : null;

  // destroy the session on the server, so the old cookie stops working
  req.session.destroy(() => {
    logEvent({ type: "LOGOUT", userId, ip: req.ip, result: "success" });
    res.redirect("/");
  });
});

module.exports = router;

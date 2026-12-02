const express = require("express");
const queries = require("../db/queries");
const { requireLogin } = require("../middleware/auth");
const { logEvent } = require("../services/logger");

const router = express.Router();

// profile page routing
router.get("/profile", requireLogin, (req, res) => {
  const profile = queries.getUserProfile(req.session.user.user_id);
  res.render("profile", {
    title: "Profile",
    profile,
    error: null,
    success: null,
  });
});

router.post("/profile", requireLogin, (req, res) => {
  const user = req.session.user;
  const name = (req.body.name || "").trim();
  const email = (req.body.email || "").trim().toLowerCase();

  // basic email validation
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!name || name.length > 50 || !validEmail) {
    return res.render("profile", {
      title: "Profile",
      profile: queries.getUserProfile(user.user_id),
      error:
        "please enter a name (the max is 50 characters) and a valid email.",
      success: null,
    });
  }

  const updated = queries.updateUserProfile(user.user_id, name, email);

  // log the result if user profile was successfully updated or not
  logEvent({
    type: "PROFILE_UPDATE",
    userId: user.user_id,
    ip: req.ip,
    result: updated ? "success" : "failure",
  });

  if (!updated) {
    return res.render("profile", {
      title: "Profile",
      profile: queries.getUserProfile(user.user_id),
      error: "Could not update your profile.",
      success: null,
    });
  }

  // Keep the session in step so the new name shows straight away
  req.session.user.user_name = name;

  res.render("profile", {
    title: "Profile",
    profile: queries.getUserProfile(user.user_id),
    error: null,
    success: "Profile updated.",
  });
});

// user profile endpoint
router.get("/api/profile", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "not logged in" });
  }

  // secure version makes getUserProfile returns only name, email and role
  // while insecure makes getUserProfile uses SELECT *, so the password hash is also returned
  const profile = queries.getUserProfile(req.session.user.user_id);

  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }

  logEvent({
    type: "PROFILE_API",
    userId: req.session.user.user_id,
    ip: req.ip,
    result: "success",
  });
  res.json(profile);
});

module.exports = router;

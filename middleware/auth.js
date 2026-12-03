// main authenication configuration file for the application.

function requireLogin(req, res, next) {
  // req.session.user is set after a login is successful
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.user_role !== "ADMIN") {
    //logs if attacker tries to access the admin page without being an admin
    logEvent({
      type: "ACCESS_DENIED",
      userId: req.session.user ? req.session.user.user_id : null,
      ip: req.ip,
      result: "denied",
      details: {
        path: req.originalUrl,
      },
    });
    return res.status(403).render("error", { message: "Access Denied" });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };

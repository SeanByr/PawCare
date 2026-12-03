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
    return res.status(403).render("error", { message: "Access Denied" });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };

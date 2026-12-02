const session = require("express-session");

function sessionMiddleware() {
  return session({
    secret: process.env.SESSION_SECRET, // signs the session cookies, makes it so it cant be forged
    resave: false, // dont resave any session
    saveUninitialized: false, // only create a session once something is stored
    // future secure: add the following { httpOly: true, secure: true, sameSite='lax'}
    // leave these out for the insecure version ^^
  });
}

function securityHeaders(req, res, next) {
  //does nothing for now, only in secure version.
  // add Conetent security policy (CSP)
  next();
}

function errorHandler(err, req, res, next) {
  console.error(err);
  // for secure: dont change the error message, generic message is better.
  // insecure: add teh err to the stack on the page.
  res.status(500).render("error", { message: "Something went wrong :(" });
}

module.exports = { sessionMiddleware, securityHeaders, errorHandler };

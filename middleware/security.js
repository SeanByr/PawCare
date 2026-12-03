const session = require("express-session");
const helmet = require("helmet");

function sessionMiddleware() {
  return session({
    secret: process.env.SESSION_SECRET, // signs the session cookies, makes it so it cant be forged
    resave: false, // dont resave any session
    saveUninitialized: false, // only create a session once something is stored
    // change from connect.sid to pawcare.sid, doesnt tell attackers that im using Express
    name: "pascare.sid",
    cookie: {
      httpOnly: true, // an XSS can steal the session cookie when httpOnly is true
      sameSite: "lax", //
      secure: process.env.COOKIE_SECURE === "true",
      maxAge: 60 * 60 * 1000, // set teh session expiry to 1 hour
    },
  });
}

// helmet sets the security headers in a group, CSP is configured by hand.
const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
    },
  },
});

function errorHandler(err, req, res, next) {
  console.error(err);
  // for secure: dont change the error message, generic message is better.
  // insecure: add teh err to the stack on the page.
  res.status(500).render("error", { message: "Something went wrong :(" });
}

module.exports = { sessionMiddleware, securityHeaders, errorHandler };

require("dotenv").config();
const express = require("express");
const path = require("path");
const {
  sessionMiddleware,
  securityHeaders,
  errorHandler,
} = require("./middleware/security");
const authRoutes = require("./routes/auth");
const reviewRoutes = require("./routes/reviews");
const vetRoutes = require("./routes/vets");
const appointmentRoutes = require("./routes/appointments");
const profileRoutes = require("./routes/profile");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// middleware
// app.use(securityHeaders); // headers on every response
app.use(express.static(path.join(__dirname, "public"))); //serves the js and css from public/
app.use(express.urlencoded({ extended: false })); // forms HTML data to req.body
app.use(express.json()); // forms JSON requests bodies to req.body
app.use(sessionMiddleware());

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.get("/", (req, res) => {
  res.render("home", { title: "PawCare" });
});

//routes for login, registration and logout
app.use(authRoutes);

// routing for 'PET_OWNER' reviews
app.use(reviewRoutes);

// routing for the vet search page.
app.use(vetRoutes);

// routing for appointments
app.use(appointmentRoutes);

// routing and profile api endpoint
app.use(profileRoutes);

// routing for the admin
app.use(adminRoutes);

// errorHandler comes after the routes so to catch all their erros.
app.use(errorHandler);

// temp testing of the logging
const { logEvent } = require("./services/logger");
logEvent({ type: "APP_START", result: "great success" });

app.listen(PORT, () => {
  console.log(`PawCare running on port ${PORT}`);
});

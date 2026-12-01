require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/", (req, res) => {
  res.render("home", { title: "PawCare" });
});

// temp testing of the logging
const { logEvent } = require("./services/logger");
logEvent({ type: "APP_START", result: "great success" });

app.listen(PORT, () => {
  console.log("PawCare running on port ${PORT}");
});

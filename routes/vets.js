const express = require("express");
const queries = require("../db/queries");
const { logEvent } = require("../services/logger");

const router = express.Router();

// anyone can view the vets, either logged in 'PET_OWNER' or just a visitor
router.get("/vets", (req, res) => {
  const search = (req.query.search || "").trim();

  // if user hasnt entered a name, show all vets
  const vets = search ? queries.searchVets(search) : queries.getAllVets();

  if (search) {
    // logging the term means SQL injection and XSS attempts show up in the logs,
    // which gives the monitoring side something to detect
    logEvent({
      type: "VET_SEARCH",
      userId: req.session.user ? req.session.user.user_id : null,
      ip: req.ip,
      result: "success",
      details: { search, results: vets.length },
    });
  }

  res.render("vets", { title: "Search for a vet", vets, search });
});

module.exports = router;

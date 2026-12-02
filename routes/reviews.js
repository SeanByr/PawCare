const express = require("express");
const queries = require("../db/queries");
const { requireLogin } = require("../middleware/auth");
const { logEvent } = require("../services/logger");

const router = express.Router();

// anyone website visitor can view the reviews page, whether they are logged in or not
router.get("/reviews", (req, res) => {
  const reviews = queries.getAllReviews();
  res.render("reviews", { title: "Reviews", reviews, error: null });
});

// to POST a review users ('PET_OWNER's) must be logged in
router.post("/reviews", requireLogin, (req, res) => {
  const user = req.session.user;

  if (user.user_role !== "PET_OWNER") {
    return res
      .status(403)
      .render("error", { message: "Only pet owners can leave reviews." });
  }

  // convert the string rating to a number
  const rating = parseInt(req.body.rating, 10);
  const comment = (req.body.comment || "").trim();

  //checks the format, not whether the text is actually safe.
  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !comment ||
    comment.length > 500
  ) {
    const reviews = queries.getAllReviews();
    return res.render("reviews", {
      title: "Reviews",
      reviews,
      error: "Please choose a rating from 1 to 5 and write a comment.",
    });
  }

  const reviewId = queries.createReview(user.user_id, rating, comment);

  if (!reviewId) {
    logEvent({
      type: "REVIEW_CREATE",
      userId: user.user_id,
      ip: req.ip,
      result: "failure",
    });
    const reviews = queries.getAllReviews();
    return res.render("reviews", {
      title: "Reviews",
      reviews,
      error: "Could not save your review.",
    });
  }

  // log the review action
  logEvent({
    type: "REVIEW_CREATE",
    userId: user.user_id,
    ip: req.ip,
    result: "success",
    details: { reviewId },
  });

  // redirect after a POST so refreshing the page doesnt submit the form again
  res.redirect("/reviews");
});

module.exports = router;

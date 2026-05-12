const express = require("express");
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  getMyListings,
  changePassword,
} = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");

// All routes are protected
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);
router.get("/me/listings", protect, getMyListings);
router.put("/me/password", protect, changePassword);

module.exports = router;
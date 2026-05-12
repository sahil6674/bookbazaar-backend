const User = require("../models/User");
const Book = require("../models/Book");
const bcrypt = require("bcryptjs");

// ── GET MY PROFILE ──
// GET /api/users/me
// Protected
async function getMyProfile(req, res){
    try{
        // req.user is already set by auth middleware
        // We just need to populate the listings with actual book data
        const user = await User.findById(req.user._id)
            .select("-password")

        // Get user's listings separately
        const listings = await Book.find({ seller: req.user._id });
        
        res.status(200).json({
            success: true,
            user: {
              ...user.toObject(),
              listings,
            },
        });

    } catch (error) {
        console.error("Get profile error", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
}

// ── UPDATE MY PROFILE ──
// PUT /api/users/me
// Protected
async function updateMyProfile(req, res){
    try{
        const { name, location, phone } = req.body;

        // Build update object with only provided fields
        const updateData = {};
        if(name) updateData.name = name;
        if(location) updateData.location = location;
        if(phone) updateData.phone = phone;

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { returnDocument: "after" }       // return updated document
        ).select("-password");

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser,
        });

    } catch (error) {
        console.error("Update profile error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
}

// ── GET MY LISTINGS ──
// GET /api/users/me/listings
// Protected
async function getMyListings(req, res) {
  try {
    // Find all books where seller = logged in user
    const listings = await Book.find({ seller: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });

  } catch (error) {
    console.error("Get listings error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

// ── CHANGE PASSWORD ──
// PUT /api/users/me/password
// Protected
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Both current and new password are required",
      });
    }

    // Get user with password
    const user = await User.findById(req.user._id);

    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await User.findByIdAndUpdate(req.user._id, {
      password: hashedPassword,
    });

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });

  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = {
  getMyProfile,
  updateMyProfile,
  getMyListings,
  changePassword,
};
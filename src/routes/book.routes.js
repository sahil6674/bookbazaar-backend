const express = require("express");
const router = express.Router();
const {
    getAllBooks,
    getBookById,
    createBook,
    deleteBook,
    updateBook,
} = require("../controllers/book.controller");
const { protect } = require("../middleware/auth.middleware");

// Public routes — no auth needed
router.get("/", getAllBooks);
router.get("/:id", getBookById);

// Protected routes — must be logged in
// 'protect' middleware runs first, then the controller
router.post("/", protect, createBook);
router.delete("/:id", protect, deleteBook);
router.put("/:id", protect, updateBook);

module.exports = router;
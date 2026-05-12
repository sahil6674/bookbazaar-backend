const Book = require("../models/Book");
const User = require("../models/User");

// ── GET ALL BOOKS ──
// GET /api/books
// Public — no login required
async function getAllBooks(req, res){
    try{
        // Read filter params from URL query string
        // e.g. /api/books?category=school&condition=New&maxPrice=200
        const { category, condition, maxPrice, search } = req.query;

        // Build a filter object dynamically
        // Only add a filter if the query param exists
        const filter = { status: "available" };

        if(category) filter.category = category;
        if(condition) filter.condition = condition;
        if(maxPrice) filter.price = { $lte: parseInt(maxPrice) };
        // $lte means "less than or equal to" — MongoDB query operator

        // $regex allows partial text matching (like SQL LIKE)
        // $options: "i" makes it case-insensitive
        if(search){
            filter.title = { $regex:  search, $options: "i"};
        }

        // Find books matching filter
        // .populate("seller", "name location") replaces seller ID
        // with actual seller name and location from Users collection
        // .sort({ createdAt: -1 }) shows newest listings first
        const books = await Book.find(filter)
            .populate("seller", "name location")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: books.length,
            books,
        });

    } catch (error) {
        console.error("Get all books error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
}

// ── GET SINGLE BOOK ──
// GET /api/books/:id
// Public — no login required
async function getBookById(req, res){
    try{
        const book = await Book.findById(req.params.id)
            .populate("seller", "name location phone");

        if(!book){
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        res.status(200).json({ success: true, book });

    } catch (error) {
        console.error("Get book error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
}

// ── CREATE BOOK LISTING ──
// POST /api/books
// Protected — must be logged in
async function createBook(req, res){
    try{
        const {
            title, subject, category, condition,
            price, originalPrice, description,
        } = req.body;

        // Validate required fields
        if (!title || !subject || !category || !condition || !price || !description) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields",
            });
        }

        // Create the book — seller is taken from req.user
        // (set by auth middleware, so we know who's logged in)
        const book = await Book.create({
            title,
            subject,
            category,
            condition,
            price,
            originalPrice: originalPrice || 0,
            description,
            seller: req.user._id,    // ← comes from auth middleware
        });

        // Add book to user's listings array
        await User.findByIdAndUpdate(req.user._id, {
            $push: { listings: book._id },
        });

        res.status(201).json({
            success: true,
            message: "Book listed successfully",
            book,
        });

    } catch (error) {
        console.error("Create book error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
}

// ── DELETE BOOK LISTING ──
// DELETE /api/books/:id
// Protected — must be logged in + must be the seller
async function deleteBook(req, res) {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    // Check if the logged in user is the seller
    // .toString() because ObjectId needs to be converted to string for comparison
    if (book.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own listings",
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    // Remove book from user's listings array
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { listings: req.params.id },
    });

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully",
    });

  } catch (error) {
    console.error("Delete book error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

// ── UPDATE BOOK LISTING ──
// PUT /api/books/:id
// Protected — must be logged in + must be the seller
async function updateBook(req, res) {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    // Check ownership
    if (book.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own listings",
      });
    }

    // Update only the fields that were sent
    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { returnDocument: "after" }  // return the updated document, not the old one
    );

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      book: updatedBook,
    });

  } catch (error) {
    console.error("Update book error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getAllBooks, getBookById, createBook, deleteBook, updateBook };
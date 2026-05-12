const mongoose = require("mongoose");
const { Schema } = mongoose;

const bookSchema = new Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
        },
        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true,
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            // Must be one of these values
            enum: ["school", "college", "notes", "notebooks", "guides"],
        },
        condition: {
            type: String,
            required: [true, "Condition is required"],
            enum: ["New", "Good", "Fair"],
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [1, "Price must be at least ₹1"],
        },
        originalPrice: {
            type: Number,
            default: 0,
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
        },
        // Reference to the User who listed this book
        seller:{
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        // Whether the book is still available or sold
        status: {
            type: String,
            enum: ["available", "sold"],
            default: "available",
        },
        // Image URLs — array because a listing can have multiple photos
        images:[
            {
                type: String,
            },
        ],
    },
    {
        timestamps: true,
    }
);

const Book = mongoose.model("Book", bookSchema);
module.exports = Book;
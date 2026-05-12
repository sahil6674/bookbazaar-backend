const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
    {
        name:{
            type: String,
            required: [true, "Name is required"],
            trim: true,
        },
        email:{
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password:{
            type: String,
            required: [true, "Password is required"],
            minlength: 6,
        },
        phone: {
            type: String,
            required: [true, "Phone number is required"],
        },
        location: {
            type: String,
            default: "",
        },

        // Array of book IDs this user has listed
        listings:[
            {
                type: Schema.Types.ObjectId,
                ref: "Book",
            },
        ],

        // Array of book IDs this user has purchased
        purchases:[
            {
                type: Schema.Types.ObjectId,
                ref: "Book",
            },
        ],
    },
    {
        // timestamps automatically adds createdAt and updatedAt fields
        timestamps: true,
    }
);

// Create and export the model
const User = mongoose.model("User", userSchema);
module.exports = User;
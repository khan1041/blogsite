

// src/models/Blog.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

// Create the Blog post schema
const blogSchema = new Schema({
    // Blog title
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    // Blog main content (can be AI or user-generated)
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    // Short description or summary of the blog
    summary: {
        type: String,
        default: ''
    },
    image:{
        type:String,
        required:true
    },
    // Author (Reference to the User model)
    author: {
        type: Schema.Types.ObjectId, // MongoDB ObjectId type
        ref: 'User', // Reference the User model
        required: true
    },
    // When the post was created
    createdAt: {
        type: Date,
        default: Date.now
    },
    // When the post was last updated
    updatedAt: {
        type: Date,
        default: Date.now
    }
});



// Create and export the model
const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
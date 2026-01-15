import Blog from '../model/blogScema.js';
import mongoose, { mongo } from "mongoose";

import dotenv from 'dotenv';
dotenv.config();
import { GoogleGenAI } from '@google/genai';
import cloudinary from 'cloudinary';
import getDataUrl from '../utils/urlGenrator.js';

// --- IMPROVEMENT: Check if the key is available before initialization ---
if (!process.env.GEMINI_API_KEY) {
    console.error("CRITICAL ERROR: GEMINI_API_KEY is not set in environment variables.");
}

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); 

/**
 * Helper function to generate blog content using Gemini AI
 * @param {string} title - The title for the blog post
 * @returns {Promise<{content: string, summary: string}>} - Generated content and summary
 */
const generateContent = async (title) => {
    // 1. Generate the Main Content
    const contentPrompt = `Write a concise and highly engaging blog post about the following title: "${title}". The content must be well-structured with a single main heading, subheadings, and paragraphs, and should not exceed 120 words. Provide the output in plain, clean text suitable for direct reading.`;
    const contentResult = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contentPrompt,
    });

    const content = contentResult.text.trim();

    // 2. Generate the Summary (based on the generated content)
    const summaryPrompt = `Generate a short, captivating summary (1-2 sentences) for this blog post:\n\n${content}`;
    const summaryResult = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: summaryPrompt,
    });

    const summary = summaryResult.text.trim();

    return { content, summary };
};

/**
 * @desc Create a new blog post (either user-created or AI-generated)
 * @route POST /api/v1/blogs
 * @access Private (Requires authentication to get req.user)
 */
export const createBlogPost = async (req, res) => {
    try {
        const { title, content, summary, generateWithAI } = req.body;
        // Ensure req.user._id is available from your authentication middleware
        const author = req.user ? req.user._id : 'anonymous'; // Added fallback for testing

        let blogData = {
            title,
            author,
            content: null, // Initialize to null
            summary: null, // Initialize to null
            image: null,
            cloudinary_id: null
        };

        // --- CORRECTED FILE UPLOAD HANDLING ---
        // 1. Check if a file exists (assuming Multer or similar middleware provides req.file)
        if (req.file) {
            // 2. Use the imported utility to convert the file buffer into a Data URL
            const fileDataUrl = getDataUrl(req.file);

            // 3. Upload to Cloudinary
            const mycloud = await cloudinary.v2.uploader.upload(fileDataUrl.content, {
                folder: "stories",
                // Optional: Add transformation options here if needed
            });

            // 4. Store the results in blogData
            blogData.image = mycloud.secure_url;
            blogData.cloudinary_id = mycloud.public_id;
            console.log(`Image uploaded successfully: ${blogData.image}`);
        }
        
        // --- CONTENT GENERATION LOGIC ---
        if (generateWithAI) {
            if (!title) {
                return res.status(400).json({ success: false, message: 'Title is required to generate AI content.' });
            }
            
            // Call the AI helper function
            const generated = await generateContent(title);
            blogData.content = generated.content;
            blogData.summary = generated.summary;
        } else {
            // User-provided content
            if (!content || !title) {
                return res.status(400).json({ success: false, message: 'Title and Content are required for a manual post.' });
            }
            blogData.content = content;
            // Use user-provided summary or generate one if missing
            blogData.summary = summary || blogData.content.substring(0, 150) + '...'; 
        }

        // Final check to ensure we have content before saving
        if (!blogData.content) {
             return res.status(500).json({ success: false, message: 'Content generation failed unexpectedly.' });
        }

        const newBlog = new Blog(blogData);
        await newBlog.save();

        res.status(201).json({
            success: true,
            message: 'Blog post created successfully.',
            data: newBlog
        });

    } catch (error) {
        console.error('Error creating blog post:', error);
        
        // --- IMPROVEMENT: Check for API Key error specifically ---
        let errorMessage = 'Failed to create blog post.';
        if (error.message.includes('default credentials') || error.message.includes('API Key')) {
            errorMessage = 'Authentication Error: Failed to connect to Google API. Check GEMINI_API_KEY configuration.';
        }
        
        // --- IMPROVEMENT: Handle specific Cloudinary/File errors ---
         if (error.http_code === 400 || error.message.includes('Invalid image file')) {
             errorMessage = 'File Upload Error: The uploaded file might be corrupted or not a valid image format.';
         }

        res.status(500).json({
            success: false,
            message: errorMessage,
            error: error.message
        });
    }
};


//createblog post without ai
export const createBlogPostWithoutAI=async(req,res)=>{
    try {
        const { title, content, summary } = req.body;
        const author = req.user ? req.user._id : 'anonymous'; // Added fallback for testing
        let blogData = {
            title,
            author,
            content,
            summary,
            image: null,
            cloudinary_id: null
        };
        // Check if a file exists
        if (req.file) {
            // Use the imported utility to convert the file buffer into a Data URL
            const fileDataUrl = getDataUrl(req.file);

            // Upload to Cloudinary
            const mycloud = await cloudinary.v2.uploader.upload(fileDataUrl.content, {
                folder: "stories",
            });
            // Store the results in blogData
            blogData.image = mycloud.secure_url;
            blogData.cloudinary_id = mycloud.public_id;
            console.log(`Image uploaded successfully: ${blogData.image}`);
        }

        const newBlog = new Blog(blogData);
        await newBlog.save();

        res.status(201).json({
            success: true,
            message: 'Blog post created successfully.',
            data: newBlog
        });

    } catch (error) {
        console.error('Error creating blog post:', error);
        
        // --- IMPROVEMENT: Check for API Key error specifically ---
        let errorMessage = 'Failed to create blog post.';
        if (error.message.includes('default credentials') || error.message.includes('API Key')) {
            errorMessage = 'Authentication Error: Failed to connect to Google API. Check GEMINI_API_KEY configuration.';
        }
        
        // --- IMPROVEMENT: Handle specific Cloudinary/File errors ---
         if (error.http_code === 400 || error.message.includes('Invalid image file')) {
             errorMessage = 'File Upload Error: The uploaded file might be corrupted or not a valid image format.';
         }

        res.status(500).json({
            success: false,
            message: errorMessage,
            error: error.message
        });
    }
};





/**
 * @desc Get all blog posts
 * @route GET /api/v1/blogs
 * @access Public
 */
export const getAllBlogPosts = async (req, res) => {
    try {
        // Find all blogs and populate the author field (referencing the User model)
        const blogs = await Blog.find({})
            .populate('author', 'username email') // Only fetch username and email from User
            .sort({ createdAt: -1 }); // Sort by newest first

        res.status(200).json({
            success: true,
            count: blogs.length,
            data: blogs
        });
    } catch (error) {
        console.error('Error fetching blog posts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch blog posts.',
            error: error.message
        });
    }
};




// Add other standard controller functions (getById, update, delete) here...
//getMy all blog posts

export const getMyBlogPosts=async(req,res)=>{
    try {
        const userId=req.userId;
        const myBlogs=await Blog.find({author:userId}).populate('author','username email').sort({createdAt:-1});
        res.status(200).json(
             myBlogs
        );
    } catch (error) {
        console.error('Error fetching user blog posts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user blog posts.',
            error: error.message
        });
    }
};

//get singaleblog posts

export const getSingleBlogs = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid Blog id" });
  }
  const blog = await Blog.findById(id);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }
  res.status(200).json(blog);
};



// ...existing code...
// ...existing code...
export const postDelete = async (req, res) => {
    try {
        // 1. Get the blog post ID from the request parameters
        const { id } = req.params;

        // 2. Get the authenticated user's ID (set by middleware)
        // This assumes your authentication middleware sets the user ID on the request object.
        const userId = req.user.id; 

        // 3. Find the blog post by ID and check if the author matches the current user
        const blogPost = await Blog.findOne({ _id: id });

        // Check if the blog post exists
        if (!blogPost) {
            return res.status(404).json({
                success: false,
                message: 'Blog post not found.'
            });
        }

        // Check if the authenticated user is the author of the post
        // Use toString() as blogPost.author is likely a Mongoose ObjectId
        if (blogPost.author.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this post. Only the author can delete it.'
            });
        }

        // 4. If the checks pass, delete the blog post
        await Blog.deleteOne({ _id: id });

        // 5. Send a success response
        res.status(200).json({
            success: true,
            message: 'Blog post deleted successfully.',
            data: null
        });

    } catch (error) {
        console.error('Error deleting blog post:', error);

        // Handle specific Mongoose CastError (e.g., invalid ID format)
        if (error.name === 'CastError' && error.kind === 'ObjectId') {
             return res.status(400).json({
                success: false,
                message: 'Invalid blog post ID format.',
                error: error.message
            });
        }
        
        // Handle other internal server errors
        res.status(500).json({
            success: false,
            message: 'Failed to delete blog post due to a server error.',
            error: error.message
        });
    }
};







//router create

import express from 'express'
import { createBlogPost,createBlogPostWithoutAI,  getAllBlogPosts,getMyBlogPosts,getSingleBlogs,postDelete } from '../controller/blog.js'
import { isAuth } from '../middlewares/isAuth.js';
import uploadFile from '../middlewares/multer.js';

const router=express.Router();

//create blog post route
router.post('/create',isAuth,uploadFile,createBlogPost);
router.post('/manual',isAuth, uploadFile, createBlogPostWithoutAI);
router.get('/getall',getAllBlogPosts);
router.get('/myblogs',isAuth,getMyBlogPosts);
router.get('/singale/:id',isAuth,getSingleBlogs)
router.delete("/delete/:id",isAuth,postDelete)
export default router;
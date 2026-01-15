
//router crate
import express from 'express';
import { createUser, loginUser,getMyProfile,getAllUsers } from '../controller/user.js';

import { isAuth } from '../middlewares/isAuth.js';


const router=express.Router();

//register route
router.post('/register',createUser);

//login route
router.post('/login',loginUser);

//get my profile route
router.get('/me',isAuth,getMyProfile);

//get all users route
router.get('/all',getAllUsers);

export default router;



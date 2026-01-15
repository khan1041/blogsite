

import { User } from "../model/userScema.js";
import jwt from 'jsonwebtoken'
import bcrypt from "bcrypt"
//create user
export const createUser=async(req,res)=>{
    try {
        const {username,email,password}=req.body;
        const existingUser=await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message:"User already exists"})
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser=new User({
            username,
            email,
            password:hashedPassword
        });
        await newUser.save();
        console.log(newUser)
        res.status(201).json({message:"User created successfully", user:newUser});
    } catch (error) {
        res.status(500).json({message:"Server error", error:error.message});
    }
}


//login user

export const loginUser=async(req,res)=>{
    try{
        const{email,password}=req.body;
        //check if user exists
        const existingUser=await User.findOne({email});
        if(!existingUser){
            return res.status(400).json({message:"Invalid credentials"});
        }
        

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if(!isPasswordValid){
            return res.status(400).json({message:"Invalid credentials"});
         }

        const token = existingUser.generateToken();
        res.status(200).json({message:"Login successful", token, userId: existingUser._id});

    }catch(error){
        res.status(500).json({message:"Server error"});
    }
}

//get my profile
export const getMyProfile=async(req,res)=>{
    try {
        const userId=req.userId;
        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

//get all users withouut me
export const getAllUsers=async(req,res)=>{
    try {
        const users=await User.find({_id:{$ne:req.userId}}).select({password:0});
        res.status(200).json({users});
    } catch (error) {
        res.status(500).json({message:"Server error",error:error.message});
    }
};
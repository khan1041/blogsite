

import mongoose from 'mongoose';
import jwt from "jsonwebtoken";


const userSchema = new mongoose.Schema({
  // Username field definition
  username: {
    type: String,
    required: true,
    // Removes leading/trailing whitespace
  },

  // Email field definition
  email: {
    type: String,
    required: true,
    // Stores the email in all lowercase
    // You could add a 'match' property here for regex validation
  },

  // Password field definition
  password: {
    type: String,
    required: true,
    // It's crucial to store a HASHED password, not the plaintext one!
  },
      parscess:[{type:mongoose.Schema.Types.ObjectId, ref:'Course'}],


  // Optional: A timestamp for when the user was created
  createdAt: {
    type: Date,
    default: Date.now // Sets the default value to the current date/time
  }
});

userSchema.methods.generateToken=function(){

    try {
     return jwt.sign({
   
      userId:this._id.toString(),
     email:this.email,
      //isAdmin:this.isAdmin
      // nid:this.nid
     },
     
   process.env. JWT_SECRECT_KEY,
   {
     expiresIn:"30d"
   }
   
   )
    } catch (error) {
     console.log(error)
    }
   
   }
// Export the model based on the schema
//const User = mongoose.model('User', userSchema);

export const User = mongoose.model("User", userSchema);
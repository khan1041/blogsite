
import express from 'express';
import { v2 as cloudinary } from "cloudinary"

import connectDB from './db/dbconnection.js'
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config()
// 2. Define the port number
const PORT = 3000;
import userRouter from './router/user.js';
import blog from './router/blog.js';
//mport userRouter from './router/projectRoute.js';
// 3. Initialize the Express application
const app = express();


app.get('/', (req, res) => {
  res.send('Hello from the basic Express server!');
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/blog', blog);

//router defind
app.use('/api/user', userRouter);
// 5. Start the server and listen on the defined port

 cloudinary.config({ 
 cloud_name:process.env.CLOUD_NAME, 
 api_key:process.env. CLOUD_API_KEY, 
 api_secret:process.env.API_SECRET_KEY 
 // Click 'View API Keys' above to copy your API secret
}); 



app.listen(PORT, () => {
    connectDB();
  console.log(`\n✅ Server is running on port ${PORT}`);
  console.log(`🔗 Access the server at: http://localhost:${PORT}\n`);
});






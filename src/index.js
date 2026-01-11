import dotenv from "dotenv";
import userRouter from "./routes/user.routes.js"
// 🔥 dotenv ko root se load karo
dotenv.config({ path: "./.env" });

import express from "express";
import connectDB from "./db/index.js";

const app = express();

// DEBUG — yahin se pata chalega
console.log("MONGO URI =", process.env.MONGODB_URI);

// DB connect
connectDB();

const PORT = process.env.PORT || 8000;
app.use(express.json());
app.use("/api/v1/users",userRouter);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});



// import dotenv from "dotenv";

// // 🔥 FORCE dotenv to load from ROOT
// dotenv.config({ path: "./.env" });

// import express from "express";
// import connectDB from "./db/index.js";

// const app = express();

// // 🔎 DEBUG (REMOVE AFTER FIX)
// console.log("MONGO URI =", process.env.MONGODB_URI);

// // DB connect
// connectDB();

// const PORT = process.env.PORT || 8000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });




// // // require('dotenv').config({path: './env'})
// // import dotenv from "dotenv"
// // import connectDB from "./db/index.js";

// // // import mongoose from "mongoose";
// // // import {DB_NAME} from "./constants"

// // dotenv.config({
// //   path: './env'
// // })

// // connectDB()

// // .then(() => {
// //   application.listen(process.env.PORT || 8000, () => {
// //     console.log(`*Server is running at port: $ 
// //       {process.env.PORT}`);
    
// //   })
// // })
// // .catch((err) => {
// // console.log("MONGO db connection failed !!!", err);
// // })

// // connectDB();

// /*
// import express from "express"
// const app = express()
// (async () => {
//   try {
//    await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
//    app.on("error",(error) => {
//     console.log("ERRR:",error);
//     throw error
//    })

//    app.listen(process.env.PORT,()=>{
//     console.log(`App is listening on port ${process.env,PORT}`);
    
//    })

//   } catch (error) {
//     console.error("ERROR:", error);
//     throw err
//   }
// })()

// */
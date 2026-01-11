import express from "express";
import cors from "cors";
import cookieParser from "cookieParser";
import dotenv from "dotenv";
dotenv.config();


const app = express();

app.use(cors ({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}));

app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended: true, limit: "16kb"}));
app.use(express.static("public"));
app.use(cookieParser());

// ✅ POST TEST (email, name terminal me dikhega)
app.post("/api/v1/users/register", (req, res) => {
  console.log("BODY DATA 👉", req.body);

  res.json({
    success: true,
    name: req.body.name,
    email: req.body.email
  });
}); 

// body read karne ke liye
app.use(express.json());

//routes import 
import userRouter from './routes/user.routes.js';

// ✅ ROOT TEST
app.get("/", (req, res) => {
  res.send("SERVER OK");
});

// routes declaration 
app.use("api/v1/users", userRouter);

//http://localhost:8000/api/v1/users/register
export {app}
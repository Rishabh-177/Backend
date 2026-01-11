import {Router} from "express";
import {verifyJWT} from "../middlewares/auth.js";
import {
    loginUser, 
    logoutUser,
    registerUser,
    refereshAccessToken,
    changeCurrentPassword, 
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage, 
    getUserChannelProfile, 
    getWatchHistory 
      } from "../controllers/user.controllers.js";
import {upload} from "../middlewares/multer.js"
import mongoose from "mongoose";

const router =  Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1
    },
    {
     name: "coverImage" ,
     maxCount: 1
    }
  ]),
  registerUser
);

router.route("/login").post(loginUser);


router.post("/register", (req,res)=> {
  res.status(201).json({
    message:"User Registered Successfully"
  });
});
router.route("/register").post(registerUser)
//router.router("/login").post(login)

// secured routes
router.route("/logout").post(verifyJWT, logoutUser)
router.route("/refresh-token").post(refereshAccessToken)
router.route("/change-password").post(verifyJWT,
  changeCurrentPassword)
router.route("/current-user").get(verifyJWT,getCurrentUser)
router.route("/update-account").patch(verifyJWT,updateAccountDetails)
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar)
router.route("/coverImage").patch(verifyJWT,upload.single("/coverImage"),updateUserCoverImage)
router.route("/c/:username").get(verifyJWT, getUserChannelProfile)
router.route("/history").get(verifyJWT, getWatchHistory)

export default router;
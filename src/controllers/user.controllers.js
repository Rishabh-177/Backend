import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import{User} from "../models/user.model.js"
import{uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import { subscribe } from "diagnostics_channel";

const generateAccessAndRefereshToken = async(userId) =>{
  try{
    const user = await User.findById(userId)
    const accesssToken = user.generateAccessToken()
    const refereshToken = user.generateRefereshToken()

  user.refereshToken = refereshToken
 await user.save({validateBeforeSave: false})

 return {accesssToken, refereshToken}


  } catch (error){
    throw new ApiError(500, "Something went wrong while generating referesh and accesss token")
  }
}
const loginUser = asyncHandler(async(req,res)=>{
  // req body -> data
  // username or email
  // find the user
  // password check
  // Access the refersetoken
  // send cookise


  const {email, username, password} = req.body

  if(!username || !email){
    throw new ApiError(400, "username or email is required")
  }
 
  const user = await User.findOne ({
    $or: [{username}, {email}]
   })

   if(!user) {
    throw new ApiError(400, "User does not exist")
   }

  const isPasswordValid = await user.isPasswordCorrect(password)

  if(!isPasswordValid){
    throw new ApiError(401, "Invalid user credentials")
  }

const {accesssToken, refereshToken} = await generateAccessAndRefereshToken(user._id)

const loggedInUser = await User.findById(user._id).
select("-password -refreshToken")

const options = {
  httpOnly: true,
  secure: true
}

return res
.status(200)
.cookie("accessToken", accesssToken, options)
.cookie("refreshToken",refereshToken,options)
.json(
  new ApiResponse(
   200,
   {
    user: loggedInUser, accesssToken, refereshToken
   } ,
   "User logged In Successfuly"
  )
)
})


const registerUser = asyncHandler(async (req, res) => {
 // get user details from frontend
 // validation
 // check if user already exites: username or emails
 // check for images, check for avater
 //uplode them to cloudinary,avatar
 //create user object - cretae entry in db
 // remove password and refresh token field from response
 //check for user createion
 //return res

 const {fullName, email, username, password} = req.body
 console.log("email:",email);
 
 if ( 
  [fullName, email, username, password].some((field) =>field?.trim()==="")

) {
  throw new ApiError(400, "All fields are required")
}
  const exitedUser = await User.findOne ({
    $or: [{username},{email}]
  })
  if (exitedUser) {
    throw new ApiError(409,"User with email or username already exists")
  }
 const avatarLocalPath = req.field?.avatar[0]?.path;
const coverImageLocalPath = req.field?.coverImage[0]?.path;

if(!avatarLocalPath){
  throw new ApiError(400,"Avatar file is required")
}

const avatar = await uploadOnCloudinary(avatarLocalPath)
const coverImage = await uploadOnCloudinary(coverImageLocalPath)

if(!avatar) {
  throw new ApiError(400, "Avatar file is required")
}

const user = await User.create({
  fullName,
  avatar: avatar.url,
  coverImage: coverImage?.url || "",
  email,
  password,
  username: username.toLowerCase()
})

const createdUser = await User.findById(user._id).select (
  "-password -refreshToken"
)

if(!createdUser) {
  throw new ApiError(500, "Something went wrong while registering the user")
}

return res.status(201).json(
  new ApiResponse(200, createdUser, "User registered Successfully")
)

})

const logoutUser = asyncHandler(async(req, res) =>{
 await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refereshToken: undefined
      }
    },
    {
      new: true
    }
  )

  const options = {
    httpOnly: true,
    secure: true
  }

  return res 
  .status(200)
  .clearCookie("accessToken", options)
  .clearCookie("refreshToken", options)
  .json(new ApiResponse(200,{}, "User logged Out"))

})

const refereshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookie.refereshToken || req.body.refereshToken

 if (!incomingRefreshToken) {
  throw new ApiError(401, "unauthorized request")
 }

 try{

const decodedToken = jwt.verify(
 incomingRefreshToken,
 process.env.REFRESH_TOKEN_SECRET 
)

const user =  await User.findById(decodedToken?._id)

if(!user) {
  throw new ApiError(401, "Invalid refresh token")
}

if(incomingRefreshToken !== user?.refereshToken) {
  throw new ApiError(401, "Refresh token is expired or used")
}

const options = {
  httpOnly: true,
  secure: true
}

const {accesssToken, refreshToken} = await generateAccessAndRefereshToken(user._id)

return res
.status(200)
.cookie("accessToken", accesssToken, options)
.cookie("refreshToken",refreshToken, options)
.json(
  new ApiResponse(
    200,
    {accesssToken, refreshToken: newRefreshToken},
    "Access token refreshed "
    )
  )
} catch (error){
  throw new ApiError(401, error?.message || "Invalid refresh token")
}
})

const changeCurrentPassword = asyncHandler(async(req, res) => {
  const {oldPassword, newPassword} = req.body
  
  const user = await User.findById(req.user?._id)
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

if(!isPasswordCorrect){
  throw new ApiError (400, "Invalid old password")
}

user.password = newPassword
await user.save({validateBeforeSave: false})

return res
.status(200)
.json(new ApiResponse(200, {}, "Password changed successfully"))

})

const getCurrentUser = asyncHandler(async(req, res) => {
  return res
  .status(200)
  .json(200, req.user, "current user fetched successfully")
})

  const updateAccountDetails = asyncHandler(async(req, res) =>{
    const {fullName, email} = req.body

    if(!fullName || !email){
      throw new ApiError(400, "All fields are required")
    }

   const user =  User.findByIdAndUpdate(
    req.user?._id,
    {
     $set: {
          fullName,
          email: email
     }
    },
    {new: true}
  ).select("-password")

  return res
  .select(200)
  .json(new ApiResponse(200, user, "Account details update successfully"))
  
});

const updateUserAvatar = asyncHandler(async(req,res)=>{
  const avatarLocalPath = req.file?.path

  if(!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is missing ")
  }
  const avatar = await uploadOnCloudinary
  (avatarLocalPath)

  if(!avatar.url){
    throw new ApiError(400, "Error while uploading on avatar")
  }

 const user =  await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:{
        avatar: avatar.url
      }
    },
    {new: true}
  ).select("-password")

  return res 
  .status(200)
  .json(
    new ApiError(200, user, "Avatar image updating successfully")
  )
})

const updateUserCoverImage = asyncHandler(async(req,res)=>{
  const coverImageLocalPath = req.file?.path

  if(!coverImageLocalPath){
    throw new ApiError(400, "CoverImage file is missing")
  }
  const coverImage = await uploadOnCloudinary(coverImageLocalPath)

  if(!coverImage.url){
    throw new ApiError(400, "Error while uploding on avatar")
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:{
        coverImage: coverImage.url
      }
    },
    {new: true}
  ).select("-password")

  return res 
  .status(200)
  .json(
    new ApiError(200, user, "Cover image updating successfully")
  )
})

const getUserChannelProfile = asyncHandler(async(req,res) => {
  const {username} = req.params

  if(!username?.trim()){
    throw new ApiError(400, "username is missing")
  }

  const channel = await User.aggregate([
    
    {
      $match:{
        username: username?.toLowerCase()
      }
    },
    {
      $lookup: {
        from: "Subscription",
        localField: "_id",
        foreignField: "channel",
        as:"subscribers"
      }
    },
    {
      $lookup: {
        from: "Subscription",
        localField: "_id",
        foreignField: "subscriber",
        as:"subscribedTo"
      }
    },
    {
      $addFields: {
        subscribersCount: {
          $size: "$subscribers"
        },
        channelsSubscribedTCount:{
          $size: "$subscribedTo"
        },
        isSubscribed: {
          $cond: {
            if : {$in: [req.user?._id,"subscribers.subscriber"]},
            then: true,
            else: false
          }
        }
      }
    },
    {
      $project: {
        fullName: 1,
        username: 1,
        subscribersCount: 1,
        channelSubscribedToCount: 1,
        isSubscribed: 1,
        avatar: 1,
        coverImage: 1,
        email: 1
      }
    }
  ])

  if(!channel?.length){
    throw new ApiError(400, "channel does not exists")
  }
     return res
     .status(200)
     .json(
      new ApiResponse(200, channel[0], "User channel fetched successfully")
     )
})

const getWatchHistory = asyncHandler(async(req,res)=>{
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user._id)
      }
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "user",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullName: 1,
                    username: 1,
                    avatar: 1
                    }
                }
              ]
            }
          },
          {
             $addFields: {
              owner : {
                $first: "$owner"
              }
             }
          }
        ]
      }
    }
  ])

  return res
  .status(200)
  .json(
    new ApiResponse(
      200,
      user[0].WatchHistory,
      "Watch history fetched successfully"
    )
  )
})

export {
  registerUser,
  loginUser,
  logoutUser,
  refereshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory
}
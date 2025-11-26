import { User } from "../models/userModel.js";
import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import jwt from "jsonwebtoken";
import { deleteOne, getOne, updateOne } from "./handlerFactory.js";
const filterObj = (obj, ...allowedFields) => {
  const newobj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedFields.includes(el)) newobj[el] = obj[el];
  });
  return newobj;
};
const getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find();
  res.status(201).json({
    status: "success",
    data: {
      users,
    },
  });
});

const updateMe = catchAsync(async (req, res, next) => {
  //create an erroe for if user posts password data
  if (req.body.password || req.user.passwordConfirm) {
    return next(new AppError("this route is not ofr pass updates", 400));
  }
  //update the suer documemt
  const filterBody = filterObj(req.body, "name", "email");
  const upatedUser = await User.findByIdAndUpdate(req.user.id, filterBody, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({
    status: "success",
    data: {
      user: upatedUser,
    },
  });
});
const deleteMe = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { active: false });

  res.send(204).json({
    status: "success",
    data: null,
  });
});
const getUser = getOne(User);

//admin powers
const deleteUser = deleteOne(User);
const updateUser = updateOne(User);
export { getAllUsers, updateMe, deleteMe, deleteUser, updateUser, getUser };

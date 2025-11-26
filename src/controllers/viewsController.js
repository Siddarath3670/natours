import catchAsync from "../utils/catchAsync.js";
import AppError from "../utils/appError.js";
import { Tour } from "../models/tourModel.js";
import { User } from "../models/userModel.js";
const getOverview = catchAsync(async (req, res, next) => {
  const tours = await Tour.find();
  res.status(200).render("overview", {
    title: "All Tours",
    tours,
  });
});
const getTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findOne({ slug: req.params.slug }).populate({
    path: "reviews",
    select: "review rating user",
  });
  if (!tour) {
    return next(new AppError("there is no tour with that name", 404));
  }
  res.status(200).render("tour", {
    title: "the forest hiker Tour",
    tour,
  });
});

const getLoginForm = catchAsync(async (req, res, next) => {
  res.status(200).render("login", {
    title: "login into your account",
  });
});
const getAccount = catchAsync(async (req, res, next) => {
  res.status(200).render("account", {
    title: "your account",
  });
});

const updateUserData = catchAsync(async (req, res, next) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    {
      name: req.body.name,
      email: req.body.email,
    },
    {
      new: true,
      runValidatorsL: true,
    }
  );
  // Your async code here
  res.status(200).render("account", {
    title: "your account",
    user: updatedUser,
  });
});

export { getOverview, getTour, getLoginForm, getAccount, updateUserData };

import { Review } from "../models/reviewModel.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { createOne, deleteOne, getOne, updateOne } from "./handlerFactory.js";

const getReviews = catchAsync(async (req, res, next) => {
  let filter = {};
  if (req.params.tourId) {
    filter.tour = req.params.tourId;
  }
  const reviews = await Review.find(filter);

  res.status(200).json({
    status: "success",
    data: { reviews },
  });
});

const setTourUserId = (req, res, next) => {
  if (!req.body.tour) req.body.tour = req.params.tourId;
  if (!req.body.user) req.body.user = req.user.id;
  next();
};

const createReview = createOne(Review);
const getReview = getOne(Review);
const deleteReview = deleteOne(Review);
const updateReview = updateOne(Review);
export {
  getReviews,
  createReview,
  deleteReview,
  updateReview,
  setTourUserId,
  getReview,
};

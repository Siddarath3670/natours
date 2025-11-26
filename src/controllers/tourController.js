import { Tour } from "../models/tourModel.js";
import AppError from "../utils/appError.js";
import catchAsync from "../utils/catchAsync.js";
import { createOne, deleteOne, getOne, updateOne } from "./handlerFactory.js";

const aliasDemo = (req, res, next) => {
  req.query = {
    ...req.query,
    limit: "5",
    sort: "-ratingsAverage,price",
    fields: "name,duration,difficulty,ratingsAverage,price,summary",
  };
  console.log("Modified query in aliasDemo:", req.query);
  next();
};

const createTour = createOne(Tour);

const getAllTours = catchAsync(async (req, res, next) => {
  //console.log("GET ALL TOURS → req.query:", req.query);
  //building the query
  //1a filtering
  const queryObj = { ...req.query };
  // console.log(req.query);
  const exclusion = ["page", "sort", "limit", "fields"];
  exclusion.forEach((el) => delete queryObj[el]);
  //1b.advance filtering
  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

  let query = Tour.find(JSON.parse(queryStr));
  // console.log(JSON.parse(queryStr));
  //1c sorting
  if (req.query.sort) {
    const sortBy = req.query.sort.split(",").join(" ");
    console.log(sortBy);

    query = query.sort(sortBy);
  } else {
    query = query.sort("_id");
  }
  //1d limiting
  if (req.query.fields) {
    const fields = req.query.fields.split(",").join(" ");
    query = query.select(fields);
  } else {
    query = query.select("-__v");
  }
  //1e pagination
  const page = req.query.page * 1 || 1;
  const limit = req.query.limit * 1 || 100;
  //console.log("Limit used:", limit);
  const skip = (page - 1) * limit;
  query = query.skip(skip).limit(limit);
  if (req.query.page) {
    const numTours = await Tour.countDocuments();
    if (skip >= numTours) {
      throw new Error("this page does not exist");
    }
  }
  //executing the query

  const allTours = await query;

  res.status(200).json({
    status: "success",
    results: allTours.length,
    data: {
      tour: allTours,
    },
  });
});

const getTour = getOne(Tour, { path: "reviews" });
const updateTour = updateOne(Tour);

const deleteTour = deleteOne(Tour);
//catchAsync(async (req, res, next) => {
//   const tour = await Tour.findByIdAndDelete(req.params.id);
//   if (!tour) {
//     return next(new AppError("No tour found with that id", 404));
//   }
//   res.status(200).json({
//     status: "success",

//     data: {
//       tour: tour,
//     },
//   });
// });

const getTourStats = catchAsync(async (req, res, next) => {
  const stats = await Tour.aggregate([
    {
      $match: { ratingsAverage: { $gte: 4.5 } },
    },
    {
      $group: {
        _id: "$difficulty",
        num: { $sum: 1 },
        numRatings: { $sum: "$ratingsQuantity" },
        avgRating: { $avg: "$ratingsAverage" },
        avgprice: { $avg: "$price" },
        minprice: { $min: "$price" },
        maxPrice: { $max: "$price" },
      },
    },
    {
      $sort: { avgprice: 1 },
    },
    // {
    //   $match: {
    //     _id: { $ne: "easy" },
    //   },
    // },S
  ]);
  res.status(200).json({
    status: "success",

    data: {
      stats,
    },
  });
});

const getMonthlyPlan = catchAsync(async (req, res, next) => {
  const year = req.params.year * 1;
  const plan = await Tour.aggregate([
    {
      $unwind: "$startDates",
    },
    {
      $match: {
        startDates: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id: { $month: "$startDates" },
        numTourStarts: { $sum: 1 },
        tours: { $push: "$name" },
      },
    },
    {
      $addFields: { month: "$_id" },
    },
    {
      $project: {
        _id: 0,
      },
    },
    {
      $sort: {
        numTourStarts: -1,
      },
    },
    {
      $limit: 12,
    },
  ]);

  res.status(200).json({
    status: "success",

    data: {
      plan,
    },
  });
});

const getToursWithin = catchAsync(async (req, res, next) => {
  const { distance, latlng, unit } = req.params;
  console.log("Received params:", req.params);
  const [lat, lng] = latlng.split(",");

  if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
    return next(
      new AppError("Latitude and longitude must be valid numbers", 400)
    );
  }
  const radius = unit === "mi" ? distance / 3963.2 : distance / 6378.1;
  const tours = await Tour.find({
    startLocation: { $geoWithin: { $centerSphere: [[lng, lat], radius] } },
  });
  res.status(200).json({
    status: "success",
    results: tours.length,
    data: {
      data: tours,
    },
  });
});

const getDistance = catchAsync(async (req, res, next) => {
  const { latlng, unit } = req.params;
  console.log("Received params:", req.params);
  const [lat, lng] = latlng.split(",");

  const multiplier = unit === "mi" ? 0.000621371 : 0.001;
  if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
    return next(
      new AppError("Latitude and longitude must be valid numbers", 400)
    );
  }
  const distances = await Tour.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [lng * 1, lat * 1],
        },
        distanceField: "distance",
        distanceMultiplier: multiplier,
      },
    },
    {
      $project: {
        distance: 1,
        name: 1,
      },
    },
  ]);
  res.status(200).json({
    status: "success",
    results: distances.length,
    data: {
      data: distances,
    },
  });
});

export {
  createTour,
  getAllTours,
  getTour,
  updateTour,
  deleteTour,
  aliasDemo,
  getTourStats,
  getMonthlyPlan,
  getToursWithin,
  getDistance,
};

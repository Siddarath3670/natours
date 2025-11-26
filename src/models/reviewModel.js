import mongoose, { Schema } from "mongoose";
import { Tour } from "./tourModel.js";
const reviewschema = new Schema(
  {
    review: {
      type: String,
      required: [true, "review cannot be empty"],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    createdAt: {
      type: Date,
      default: Date.now(),
      select: false,
    },
    tour: {
      type: mongoose.Schema.ObjectId,
      ref: "Tour",
      required: [true, "review must belong to a tour"],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "review must belong to a user"],
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);
reviewschema.index({ tour: 1, user: 1 }, { unique: true });
reviewschema.pre(/^find/, function (next) {
  this.populate({
    path: "user",
    select: "name photo",
  });
  next();
});
reviewschema.statics.calcAvgRating = async function (tourID) {
  const stats = await this.aggregate([
    {
      $match: { tour: tourID },
    },
    {
      $group: {
        _id: "$tour",
        nRating: { $sum: 1 },
        avgRating: { $avg: "$rating" },
      },
    },
  ]);
  // console.log(stats);
  if (stats.length > 0) {
    await Tour.findByIdAndUpdate(tourID, {
      ratingsQuantity: stats[0].nRating,
      ratingsAverage: stats[0].avgRating,
    });
  } else {
    await Tour.findByIdAndUpdate(tourID, {
      ratingsQuantity: 0,
      ratingsAverage: 4.5,
    });
  }
};
reviewschema.post(/^findOneAnd/, async function (doc) {
  if (doc) {
    await doc.constructor.calcAvgRating(doc.tour);
  }
});
reviewschema.post("save", function () {
  // this = current document (review)
  this.constructor.calcAvgRating(this.tour);
});

export const Review = mongoose.model("Review", reviewschema);

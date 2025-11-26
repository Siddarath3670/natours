import mongoose, { Schema } from "mongoose";
import slugify from "slugify";
const tourSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, " a tour must have a name"],
      unique: true,
      trim: true,
      maxLength: [40, "a tour name must have less ir eq to 40 characters"],
      minLength: [10, "a tour name must have more or eq to 10 characters"],
    },
    slug: String,
    duration: {
      type: Number,
      required: [true, " a tour must have a duration"],
    },
    maxGroupSize: {
      type: Number,
      required: [true, " a tour must have a maxGroupSize"],
    },
    difficulty: {
      type: String,
      required: [true, " a tour must have a difficulty"],
      enum: {
        values: ["easy", "medium", "difficult"],
        message: "difficulty is either easy , medium ,difficult",
      },
    },
    price: {
      type: Number,
      required: [true, " a tour must have a price"],
    },
    priceDiscount: {
      type: Number,
      validate: {
        validator: function (val) {
          return val < this.price;
        },
        message: "discount price ({VALUE}) should be below thw regular price",
      },
    },
    summary: {
      type: String,
      trim: true,
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, "Rating must be above 1.0"],
      max: [5, "Rating must be below 5.0"],
    },
    ratingsQuantity: {
      type: Number,
      default: 4.5,
    },
    rating: {
      type: Number,
      default: 4.5,
    },
    description: {
      type: String,
      required: [true, "a tour must have a description"],
    },
    imageCover: {
      type: String,
      required: [true, "a tour must have a cover image"],
    },
    images: {
      type: [String],
    },
    createdAt: {
      type: Date,
      default: Date.now(),
      select: false,
    },
    startDates: {
      type: [Date],
    },
    startLocation: {
      type: {
        type: String,
        default: "Point",
        enum: ["Point"],
      },
      coordinates: [Number],
      address: String,
      description: String,
    },
    locations: [
      {
        type: {
          type: String,
          default: "Point",
          enum: ["Point"],
        },
        coordinates: [Number],
        address: String,
        description: String,
        day: Number,
      },
    ],
    guides: [{ type: mongoose.Schema.ObjectId, ref: "User" }],
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);
tourSchema.index({ price: 1, ratingsAverage: -1 });
tourSchema.index({ slug: 1 });
tourSchema.index({ startLocation: "2dsphere" });
//virtual populate
tourSchema.virtual("reviews", {
  ref: "Review",
  foreignField: "tour",
  localField: "_id",
});
tourSchema.pre("save", function (next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});
tourSchema.pre(/^find/, function (next) {
  this.populate({
    path: "guides",
    select: "-__v -passwordChangedAt",
  });
  next();
});
export const Tour = mongoose.model("Tour", tourSchema);

import { Router } from "express";
const router = Router();

import {
  createTour,
  deleteTour,
  getAllTours,
  getTour,
  updateTour,
  aliasDemo,
  getTourStats,
  getMonthlyPlan,
  getToursWithin,
  getDistance,
} from "../controllers/tourController.js";

import reviewRouter from "./../routes/reviewRoutes.js";

router.use("/:tourId/reviews", reviewRouter);

import { protect, restrictTo } from "../controllers/authController.js";

router.route("/tour-stats").get(getTourStats);
router
  .route("/monthly-plan/:year")
  .get(protect, restrictTo("admin", "lead-guide", "guide"), getMonthlyPlan);

router
  .route("/tours-within/:distance/center/:latlng/unit/:unit")
  .get(getToursWithin);
router.route("/distance/:latlng/unit/:unit").get(getDistance);

router.route("/top-5-affordable").get(aliasDemo, getAllTours);

router
  .route("/")
  .post(protect, restrictTo("admin", "lead-guide"), createTour)
  .get(getAllTours);

router
  .route("/:id")
  .get(getTour)
  .patch(protect, restrictTo("admin", "lead-guide"), updateTour)
  .delete(protect, restrictTo("admin", "lead-guide"), deleteTour);

export default router;

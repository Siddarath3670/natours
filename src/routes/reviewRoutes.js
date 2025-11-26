import { Router } from "express";
import {
  getReviews,
  createReview,
  deleteReview,
  updateReview,
  setTourUserId,
  getReview,
} from "../controllers/reviewController.js";
const router = Router({ mergeParams: true });
import { protect, restrictTo } from "../controllers/authController.js";

router.use(protect);
router
  .route("/")
  .get(getReviews)
  .post(restrictTo("user"), setTourUserId, createReview);

router
  .route("/:id")
  .get(getReview)
  .delete(restrictTo("user", "admin"), deleteReview)
  .patch(restrictTo("user", "admin"), updateReview);

export default router;

import { Router } from "express";
const router = Router({ mergeParams: true });
import {
  getOverview,
  getTour,
  getLoginForm,
  getAccount,
  updateUserData,
} from "../controllers/viewsController.js";
import { protect, isLoggedIn } from "../controllers/authController.js";

router.use(isLoggedIn);

router.get("/", isLoggedIn, getOverview);
router.get("/tour/:slug", isLoggedIn, getTour);
router.get("/login", isLoggedIn, getLoginForm);
router.get("/me", protect, getAccount);
router.post("/submit-user-data", protect, updateUserData);
export default router;

import { Router } from "express";
import {
  forgotPassword,
  login,
  protect,
  resetPassword,
  restrictTo,
  signUp,
  updatePassword,
  logout,
} from "../controllers/authController.js";

import {
  deleteMe,
  getAllUsers,
  updateMe,
  deleteUser,
  updateUser,
  getUser,
} from "../controllers/userController.js";
import { getMe } from "../controllers/handlerFactory.js";
const router = Router();

router.post("/signup", signUp);
router.post("/login", login);
router.get("/logout", logout);
router.post("/forgotPassword", forgotPassword);
router.patch("/resetPassword/:token", resetPassword);

router.use(protect);
router.patch("/updateMyPassword", protect, updatePassword);
router.patch("/updateMe", updateMe);
router.delete("/deleteMe", deleteMe);

router.get("/me", getMe, getUser);

router.use(restrictTo("admin"));
router.route("/").get(getAllUsers);
router.route("/:id").delete(deleteUser).patch(updateUser).get(getUser);

export default router;

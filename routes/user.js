import express from "express";
import {
  bootstrapAdmin,
  getAdminStatus,
  getCurrentUser,
  getUsers,
  login,
  logout,
  singup,
  updateUser,
} from "../controller/user.js";
import { authMiddleware } from "../middlewares/auth.js";

const router = express.Router();

router.get("/admin-status/", getAdminStatus);
router.post("/bootstrap-admin/", bootstrapAdmin);
router.post("/signup/", singup);
router.post("/login/", login);
router.post("/logout/", authMiddleware, logout);
router.post("/update-user/", authMiddleware, updateUser);
router.put("/update/", authMiddleware, updateUser);
router.get("/me/", authMiddleware, getCurrentUser);
router.get("/users/", authMiddleware, getUsers);

export default router;

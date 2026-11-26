import express from "express";
import authRouter from "./auth.router.js";
import binhLuanRouter from "./binhLuan.router.js";
import datPhongRouter from "./datPhong.router.js";
import phongThueRouter from "./phongThue.router.js";
import userRouter from "./user.router.js";
import viTriRouter from "./viTri.router.js";

export const rootRouter = express.Router();

rootRouter.use("/auth", authRouter);
rootRouter.use("/vi-tri", viTriRouter);
rootRouter.use("/phong-thue", phongThueRouter);
rootRouter.use("/dat-phong", datPhongRouter);
rootRouter.use("/binh-luan", binhLuanRouter);
rootRouter.use("/users", userRouter);

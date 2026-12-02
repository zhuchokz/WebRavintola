import express from "express";
import menuRouter from "./routes/menu-router.js";
import orderRouter from './routes/order-router.js';

const router = express.Router();

// Base health-check route for /api
router.get("/", (req, res) => {
  res.json({ message: "SushiMania API ready" });
});

// Feature routers (authRouter will be mounted here once merged)
router.use("/menu", menuRouter);
router.use("/orders", orderRouter);

export default router;

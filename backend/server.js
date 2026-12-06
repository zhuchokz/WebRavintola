import express from "express";
import cors from "cors";
import "dotenv/config";
import apiRouter from "./src/api/index.js";
import {
  notFoundHandler,
  errorHandler,
} from "./src/middlewares/error-handlers.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("Hello, this is our first page of Backend SushiMania!");
});

// Mount all API routes under /api
app.use("/api", apiRouter);

// Centralized 404 and error handling
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`server working on http://localhost:${PORT}`);
});

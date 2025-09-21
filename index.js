import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import urlRoutes from "./routes/urlRoutes.js";
import { Log } from "./middleware/logger.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use("/", urlRoutes);

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI, {})
  .then(async () => {
    await Log("backend", "info", "service", `MongoDB connected`);
    await Log("backend", "info", "service", `Server running on port ${PORT}`);
    app.listen(PORT);
  })
  .catch(async (err) => {
    await Log("backend", "fatal", "service", `MongoDB connection error: ${err.message}`);
  });

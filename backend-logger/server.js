import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import activitiesRouter from "./routes/activities.js";
import authRouter from "./routes/auth.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI;
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.use("/api/activities", activitiesRouter);
app.use("/api/auth", authRouter);

app.get("/", (req, res) => {
  res.send("🌍 Footprint Logger Backend is running!");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

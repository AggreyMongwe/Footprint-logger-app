import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
  userId: { type: String, required: true }, // links activity to the user
  activity: { type: String, required: true },
  carbon: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Activity || mongoose.model("Activity", activitySchema);

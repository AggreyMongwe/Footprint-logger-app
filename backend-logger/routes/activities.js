import express from "express";
import Activity from "../models/Activity.js";
import auth from "../middleware/auth.js"; // your JWT auth middleware

const router = express.Router();

// Get activities for the logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const logs = await Activity.find({ userId: req.user.id });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a new activity
router.post("/", auth, async (req, res) => {
  const { activity, carbon } = req.body;
  try {
    const newActivity = new Activity({
      userId: req.user.id, // link to logged-in user
      activity,
      carbon
    });
    const saved = await newActivity.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update activity
router.put("/:id", auth, async (req, res) => {
  try {
    const updated = await Activity.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete activity
router.delete("/:id", auth, async (req, res) => {
  try {
    await Activity.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;

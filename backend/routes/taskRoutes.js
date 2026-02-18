const express = require("express");
const Task = require("../models/Task");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ADD TASK
router.post("/add", authMiddleware, async (req, res) => {
  const task = new Task({
    title: req.body.title,
    user: req.user.id
  });

  await task.save();
  res.json(task);
});

// GET TASKS
router.get("/", authMiddleware, async (req, res) => {
  const tasks = await Task.find({ user: req.user.id });
  res.json(tasks);
});

// DELETE TASK
router.delete("/:id", authMiddleware, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: "Task deleted" });
});
// UPDATE TASK TITLE
router.put("/:id", authMiddleware, async (req, res) => {
  const updated = await Task.findByIdAndUpdate(
    req.params.id,
    { title: req.body.title },
    { new: true }
  );
  res.json(updated);
});

// TOGGLE COMPLETE
router.put("/toggle/:id", authMiddleware, async (req, res) => {
  const task = await Task.findById(req.params.id);
  task.completed = !task.completed;
  await task.save();
  res.json(task);
});


module.exports = router;

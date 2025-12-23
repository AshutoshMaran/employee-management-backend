import mongoose from "mongoose";
import Task from "../models/taskModel.js";

const getStatus = async (req, res) => {
  const { projectId } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid projectId" });
    }

    const tasks = await Task.find({ projectId });

    if (tasks.length === 0) {
      return res.status(200).json({ status: "no tasks found" });
    }

    // check if all tasks are completed
    const allCompleted = tasks.every((task) => task.status === "Completed");

    const finalStatus = allCompleted ? "Completed" : "In-Progress";

    res.status(200).json({
      message: "Status fetched successfully",
      status: finalStatus,
    });
  } catch (error) {
    console.error("Error fetching status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export default getStatus;

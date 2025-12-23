const LeaveForm = require("../models/leaveFormSchema");

const submitLeave = async (req, res) => {
  try {
    // console.log(req.body);
    console.log("this is user",req.user);

    const { employeeId, firstName } = req.user; 
    const leave = new LeaveForm({
      employeeId,
      firstName,
      leaveType: req.body.leaveType,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      duration: req.body.duration,
      resumptionDate: req.body.resumptionDate,
      reason: req.body.reason,
      handover: req.body.handover,
    });
    console.log("leave",leave)

    await leave.save();
    console.log("this is ")
    res.status(201).json({ message: "Leave request submitted successfully", leave });
  } catch (err) {
    // console.log(err.messagef)
    res.status(500).json({ error: err.message });
  }
};

//  Admin: get all leaves
const getAllLeaves = async (req, res) => {
  try {
    const leaves = await LeaveForm.find();
    res.status(200).json(leaves);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: approve/reject leave
const updateLeaveStatus = async (req, res) => {
  try {
    const leaveId = req.params.id;
    const { approve } = req.body;

    const updatedLeave = await LeaveForm.findByIdAndUpdate(
      leaveId,
      { approve },
      { new: true }
    );

    if (!updatedLeave) {
      return res.status(404).json({ message: "Leave not found" });
    }

    res.status(200).json({ message: "Leave status updated", updatedLeave });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  submitLeave,
  getAllLeaves,
  updateLeaveStatus,
};

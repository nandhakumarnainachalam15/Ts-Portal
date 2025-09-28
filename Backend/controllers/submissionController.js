const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");

// Create submission (student)
exports.createSubmission = async (req, res) => {
  try {
    const { assignmentId, answer } = req.body;
    if (!assignmentId) {
      return res.status(400).json({ message: "assignmentId required" });
    }

    const filePath = req.file ? req.file.path : null;

    const submission = new Submission({
      assignmentId,
      studentId: req.user._id,
      answer,
      file: filePath
    });

    await submission.save();
    res.status(201).json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get current student's submission for assignment
exports.getMySubmission = async (req, res) => {
  try {
    const { id } = req.params; // assignmentId
    const sub = await Submission.findOne({
      assignmentId: id,
      studentId: req.user._id
    });

    // ✅ return null with 200 instead of 404
    return res.json(sub || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all submissions for assignment (teacher/admin only)
exports.getSubmissionsForAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // Only teacher who created assignment or admin
    if (
      assignment.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const submissions = await Submission.find({ assignmentId })
      .populate("studentId", "name email");

    res.json(submissions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Grade a submission (teacher/admin only)
exports.gradeSubmission = async (req, res) => {
  try {
    const { id } = req.params; // submission id
    const { grade, feedback } = req.body;

    const submission = await Submission.findById(id).populate("assignmentId");
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    // Only teacher who created assignment or admin
    if (
      submission.assignmentId.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    submission.grade = grade;
    submission.feedback = feedback;
    await submission.save();

    res.json(submission);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

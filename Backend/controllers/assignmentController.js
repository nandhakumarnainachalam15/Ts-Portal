const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");

exports.createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, subject } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    const assignment = new Assignment({
      title,
      description,
      dueDate,
      subject: subject || req.user.subject,
      createdBy: req.user._id,
      resources: req.files ? req.files.map(f => f.path) : []
    });

    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


exports.getAssignments = async (req, res) => {
  try {
    const { status } = req.query;
    if (req.user.role === "teacher") {
      // teacher sees all assignments they created; allow filtering by status
      const filter = { createdBy: req.user._id };
      if (status) filter.status = status;
      const assignments = await Assignment.find(filter).sort({ createdAt: -1 });
      return res.json(assignments);
    } else if (req.user.role === "student") {
      // students see only Published assignments
      const assignments = await Assignment.find({ status: "Published" }).sort({ createdAt: -1 });
      return res.json(assignments);
    } else if (req.user.role === "admin") {
      const filter = {};
      if (status) filter.status = status;
      const assignments = await Assignment.find(filter).sort({ createdAt: -1 });
      return res.json(assignments);
    }
    res.status(403).json({ message: "Forbidden" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });
    if (assignment.status !== "Draft") return res.status(400).json({ message: "Only Draft can be edited" });
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }
    const { title, description, dueDate, subject } = req.body;
    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate) assignment.dueDate = dueDate;
    if (subject) assignment.subject = subject;
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });
    if (assignment.status !== "Draft") return res.status(400).json({ message: "Only Draft can be deleted" });
    if (assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }
    await assignment.remove();
    // also remove related submissions
    await Submission.deleteMany({ assignmentId: id });
    res.json({ message: "Assignment deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["Draft", "Published", "Completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const assignment = await Assignment.findById(id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });
    // only creator or admin can change status
    if (assignment.createdBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }
    // enforce state transitions (optional strictness)
    assignment.status = status;
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getAssignments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (req.user.role === "teacher") {
      filter.createdBy = req.user._id;
      if (status) filter.status = status;
    } else if (req.user.role === "student") {
      filter.status = "Published";
    } else if (req.user.role === "admin") {
      if (status) filter.status = status;
    }

    const [assignments, total] = await Promise.all([
      Assignment.find(filter).sort({ createdAt: -1 }).skip(Number(skip)).limit(Number(limit)),
      Assignment.countDocuments(filter)
    ]);

    res.json({ assignments, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


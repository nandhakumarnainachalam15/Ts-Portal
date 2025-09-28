const User = require("../models/User");
const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");

// create teacher (admin only)
exports.createTeacher = async (req, res) => {
  try {
    const { name, email, password, subject } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "name, email, password required" });
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "User exists" });

    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const teacher = new User({
      name, email, password: hashed, role: "teacher", subject: subject || null
    });
    await teacher.save();
    res.status(201).json({ message: "Teacher created", teacher: { id: teacher._id, name: teacher.name, email: teacher.email, subject: teacher.subject } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" }).select("-password");
    res.json(teachers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.assignTeacherSubject = async (req, res) => {
  try {
    const { teacherId, subject } = req.body;
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== "teacher") return res.status(404).json({ message: "Teacher not found" });
    teacher.subject = subject;
    await teacher.save();
    res.json({ message: "Assigned subject", teacher: { id: teacher._id, name: teacher.name, subject: teacher.subject } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getStats = async (req, res) => {
  try {
    const [usersCount, teachersCount, studentsCount, assignmentsCount, submissionsCount] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ role: "student" }),
      Assignment.countDocuments(),
      Submission.countDocuments()
    ]);
    res.json({ usersCount, teachersCount, studentsCount, assignmentsCount, submissionsCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

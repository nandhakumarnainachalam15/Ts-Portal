const mongoose = require("mongoose");

const SubmissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  answer: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  reviewed: { type: Boolean, default: false },
  grade: { type: String, default: null },   
  feedback: { type: String, default: null },
  file: { type: String, default: null }
 
}, { timestamps: true });

SubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true }); // one submission per student per assignment

module.exports = mongoose.model("Submission", SubmissionSchema);

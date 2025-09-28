const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "teacher", "admin"], default: "student" },
  subject: { type: String, default: null } // used for teachers
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);

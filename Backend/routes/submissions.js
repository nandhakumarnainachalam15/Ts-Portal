const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { authenticate, allowRoles } = require("../middleware/auth");
const submissionCtrl = require("../controllers/submissionController");

// Student submits
router.post("/", authenticate, allowRoles("student"), upload.single("file"), submissionCtrl.createSubmission);

// Student gets own submission for assignment
router.get("/assignment/:id/me", authenticate, allowRoles("student"), submissionCtrl.getMySubmission);

// Teacher/Admin gets all submissions for assignment
router.get("/assignment/:assignmentId", authenticate, allowRoles("teacher", "admin"), submissionCtrl.getSubmissionsForAssignment);

// Teacher/Admin grades submission
router.put("/:id/grade", authenticate, allowRoles("teacher", "admin"), submissionCtrl.gradeSubmission);

module.exports = router;

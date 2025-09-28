const express = require("express");
const router = express.Router();
const { authenticate, allowRoles } = require("../middleware/auth"); // ✅ fixed
const assignmentCtrl = require("../controllers/assignmentController");
const upload = require("../middleware/upload");

router.use(authenticate); // all routes require authentication

// teacher routes
router.post(
  "/",
  allowRoles("teacher", "admin"),
  upload.array("resources", 3),
  assignmentCtrl.createAssignment
);

router.get("/", assignmentCtrl.getAssignments);
router.put("/:id", allowRoles("teacher", "admin"), assignmentCtrl.updateAssignment);
router.delete("/:id", allowRoles("teacher", "admin"), assignmentCtrl.deleteAssignment);
router.put("/:id/status", allowRoles("teacher", "admin"), assignmentCtrl.updateStatus);

module.exports = router;

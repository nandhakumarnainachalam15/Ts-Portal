const express = require("express");
const router = express.Router();
const { authenticate,allowRoles } = require("../middleware/auth");

const adminCtrl = require("../controllers/adminController");

router.use(authenticate);
router.post("/teacher", allowRoles("admin"), adminCtrl.createTeacher);
router.get("/teachers", allowRoles("admin"), adminCtrl.listTeachers);
router.post("/assign-subject", allowRoles("admin"), adminCtrl.assignTeacherSubject);
router.get("/stats", allowRoles("admin"), adminCtrl.getStats);

module.exports = router;

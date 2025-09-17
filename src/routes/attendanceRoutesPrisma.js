const express = require('express');
const attendanceController = require('../controllers/attendanceControllerPrisma');

const router = express.Router();

// Attendance routes
router.post('/start', attendanceController.startAttendanceSession);
router.post('/mark', attendanceController.markAttendance);
router.post('/bulk', attendanceController.markBulkAttendance);
router.get('/report', attendanceController.getAttendanceReport);
router.get('/student/:id', attendanceController.getStudentAttendance);

module.exports = router;

const { Student, Attendance } = require('../models');
const emailService = require('../utils/emailService');

class AttendanceController {
  // POST /api/attendance/start - Start attendance session
  async startAttendanceSession(req, res) {
    try {
      const { subject, className } = req.body;
      
      // Get all active students
      const students = await Student.findAll({
        where: { isActive: true },
        order: [['rollNo', 'ASC']]
      });

      // Generate session ID
      const sessionId = `ATT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      res.json({
        success: true,
        message: 'Attendance session started',
        data: {
          sessionId,
          subject: subject || 'General',
          className: className || 'All Classes',
          students,
          totalStudents: students.length
        }
      });
    } catch (error) {
      console.error('Error starting attendance session:', error);
      res.status(500).json({
        success: false,
        message: 'Error starting attendance session',
        error: error.message
      });
    }
  }

  // POST /api/attendance/mark - Mark attendance
  async markAttendance(req, res) {
    try {
      const { studentId, status, subject, sessionId, remarks } = req.body;
      const attendanceDate = new Date().toISOString().split('T')[0]; // Today's date

      // Validate student exists
      const student = await Student.findByPk(studentId);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      // Check if attendance already marked for today
      const existingAttendance = await Attendance.findOne({
        where: {
          studentId,
          attendanceDate,
          subject: subject || 'General'
        }
      });

      if (existingAttendance) {
        return res.status(400).json({
          success: false,
          message: 'Attendance already marked for this student today'
        });
      }

      // Create attendance record
      const attendance = await Attendance.create({
        studentId,
        attendanceDate,
        status,
        subject: subject || 'General',
        sessionId,
        remarks
      });

      // Send email notification if student is absent
      if (status === 'ABSENT') {
        const emailResult = await emailService.sendAbsenceNotification(student, subject || 'General');
        if (emailResult.success) {
          await attendance.update({
            remarks: (remarks || '') + ' [Email notification sent to parent]'
          });
        }
      }

      // Fetch the created attendance with student details
      const attendanceWithStudent = await Attendance.findByPk(attendance.id, {
        include: [{
          model: Student,
          as: 'student',
          attributes: ['id', 'rollNo', 'name', 'email', 'parentEmail', 'className']
        }]
      });

      res.json({
        success: true,
        message: 'Attendance marked successfully',
        data: attendanceWithStudent
      });
    } catch (error) {
      console.error('Error marking attendance:', error);
      res.status(500).json({
        success: false,
        message: 'Error marking attendance',
        error: error.message
      });
    }
  }

  // POST /api/attendance/bulk - Mark attendance for multiple students
  async markBulkAttendance(req, res) {
    try {
      const { attendanceData, subject, sessionId } = req.body;
      const attendanceDate = new Date().toISOString().split('T')[0];

      const results = [];
      const errors = [];

      for (const item of attendanceData) {
        try {
          const { studentId, status, remarks } = item;

          // Validate student exists
          const student = await Student.findByPk(studentId);
          if (!student) {
            errors.push({ studentId, error: 'Student not found' });
            continue;
          }

          // Check if attendance already marked for today
          const existingAttendance = await Attendance.findOne({
            where: {
              studentId,
              attendanceDate,
              subject: subject || 'General'
            }
          });

          if (existingAttendance) {
            errors.push({ studentId, error: 'Attendance already marked for this student today' });
            continue;
          }

          // Create attendance record
          const attendance = await Attendance.create({
            studentId,
            attendanceDate,
            status,
            subject: subject || 'General',
            sessionId,
            remarks
          });

          // Send email notification if student is absent
          if (status === 'ABSENT') {
            const emailResult = await emailService.sendAbsenceNotification(student, subject || 'General');
            if (emailResult.success) {
              await attendance.update({
                remarks: (remarks || '') + ' [Email notification sent to parent]'
              });
            }
          }

          results.push(attendance);
        } catch (error) {
          errors.push({ studentId: item.studentId, error: error.message });
        }
      }

      res.json({
        success: true,
        message: `Attendance marked for ${results.length} students`,
        data: {
          successful: results.length,
          failed: errors.length,
          results,
          errors
        }
      });
    } catch (error) {
      console.error('Error marking bulk attendance:', error);
      res.status(500).json({
        success: false,
        message: 'Error marking bulk attendance',
        error: error.message
      });
    }
  }

  // GET /api/attendance/report - Get attendance report
  async getAttendanceReport(req, res) {
    try {
      const { studentId, className, subject, startDate, endDate, status } = req.query;

      let whereClause = {};
      let includeClause = [];

      // Filter by student ID
      if (studentId) {
        whereClause.studentId = studentId;
        includeClause.push({
          model: Student,
          as: 'student',
          attributes: ['id', 'rollNo', 'name', 'email', 'className']
        });
      }

      // Filter by class name
      if (className) {
        includeClause.push({
          model: Student,
          as: 'student',
          where: { className },
          attributes: ['id', 'rollNo', 'name', 'email', 'className']
        });
      }

      // Filter by subject
      if (subject) {
        whereClause.subject = subject;
      }

      // Filter by status
      if (status) {
        whereClause.status = status;
      }

      // Filter by date range
      if (startDate && endDate) {
        whereClause.attendanceDate = {
          [require('sequelize').Op.between]: [startDate, endDate]
        };
      } else if (startDate) {
        whereClause.attendanceDate = {
          [require('sequelize').Op.gte]: startDate
        };
      } else if (endDate) {
        whereClause.attendanceDate = {
          [require('sequelize').Op.lte]: endDate
        };
      }

      const attendanceRecords = await Attendance.findAll({
        where: whereClause,
        include: includeClause.length > 0 ? includeClause : [{
          model: Student,
          as: 'student',
          attributes: ['id', 'rollNo', 'name', 'email', 'className']
        }],
        order: [['attendanceDate', 'DESC'], ['createdAt', 'DESC']]
      });

      // Calculate statistics
      const totalRecords = attendanceRecords.length;
      const presentCount = attendanceRecords.filter(record => record.status === 'PRESENT').length;
      const absentCount = attendanceRecords.filter(record => record.status === 'ABSENT').length;

      res.json({
        success: true,
        data: {
          records: attendanceRecords,
          statistics: {
            total: totalRecords,
            present: presentCount,
            absent: absentCount,
            attendanceRate: totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0
          }
        }
      });
    } catch (error) {
      console.error('Error fetching attendance report:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching attendance report',
        error: error.message
      });
    }
  }

  // GET /api/attendance/student/:id - Get attendance for specific student
  async getStudentAttendance(req, res) {
    try {
      const { id } = req.params;
      const { startDate, endDate, subject } = req.query;

      let whereClause = { studentId: id };

      if (subject) {
        whereClause.subject = subject;
      }

      if (startDate && endDate) {
        whereClause.attendanceDate = {
          [require('sequelize').Op.between]: [startDate, endDate]
        };
      }

      const attendanceRecords = await Attendance.findAll({
        where: whereClause,
        include: [{
          model: Student,
          as: 'student',
          attributes: ['id', 'rollNo', 'name', 'email', 'className']
        }],
        order: [['attendanceDate', 'DESC']]
      });

      // Calculate student statistics
      const totalDays = attendanceRecords.length;
      const presentDays = attendanceRecords.filter(record => record.status === 'PRESENT').length;
      const absentDays = attendanceRecords.filter(record => record.status === 'ABSENT').length;

      res.json({
        success: true,
        data: {
          student: attendanceRecords[0]?.student || null,
          records: attendanceRecords,
          statistics: {
            totalDays,
            presentDays,
            absentDays,
            attendanceRate: totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0
          }
        }
      });
    } catch (error) {
      console.error('Error fetching student attendance:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching student attendance',
        error: error.message
      });
    }
  }
}

module.exports = new AttendanceController();

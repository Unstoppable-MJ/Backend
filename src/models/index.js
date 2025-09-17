const sequelize = require('./database');
const Student = require('./Student');
const Attendance = require('./Attendance');

// Define associations
Student.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendanceRecords' });
Attendance.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

module.exports = {
  sequelize,
  Student,
  Attendance
};

const prisma = require('../lib/prisma');

class StudentController {
  // GET /api/students - Get all students
  async getAllStudents(req, res) {
    try {
      const students = await prisma.student.findMany({
        where: { isActive: true },
        orderBy: { rollNo: 'asc' }
      });
      
      res.json({
        success: true,
        data: students,
        count: students.length
      });
    } catch (error) {
      console.error('Error fetching students:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching students',
        error: error.message
      });
    }
  }

  // GET /api/students/:id - Get student by ID
  async getStudentById(req, res) {
    try {
      const { id } = req.params;
      const student = await prisma.student.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      res.json({
        success: true,
        data: student
      });
    } catch (error) {
      console.error('Error fetching student:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching student',
        error: error.message
      });
    }
  }

  // POST /api/students - Create new student
  async createStudent(req, res) {
    try {
      const { rollNo, name, email, parentEmail, className, phone, address } = req.body;

      // Check if roll number already exists
      const existingStudent = await prisma.student.findUnique({ 
        where: { rollNo } 
      });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'Student with this roll number already exists'
        });
      }

      // Check if email already exists
      const existingEmail = await prisma.student.findUnique({ 
        where: { email } 
      });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'Student with this email already exists'
        });
      }

      const student = await prisma.student.create({
        data: {
          rollNo,
          name,
          email,
          parentEmail,
          className,
          phone,
          address
        }
      });

      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data: student
      });
    } catch (error) {
      console.error('Error creating student:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating student',
        error: error.message
      });
    }
  }

  // PUT /api/students/:id - Update student
  async updateStudent(req, res) {
    try {
      const { id } = req.params;
      const { rollNo, name, email, parentEmail, className, phone, address } = req.body;

      const student = await prisma.student.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      // Check if roll number is being changed and if it already exists
      if (rollNo && rollNo !== student.rollNo) {
        const existingStudent = await prisma.student.findFirst({
          where: { 
            rollNo,
            id: { not: parseInt(id) }
          }
        });
        if (existingStudent) {
          return res.status(400).json({
            success: false,
            message: 'Student with this roll number already exists'
          });
        }
      }

      // Check if email is being changed and if it already exists
      if (email && email !== student.email) {
        const existingEmail = await prisma.student.findFirst({
          where: { 
            email,
            id: { not: parseInt(id) }
          }
        });
        if (existingEmail) {
          return res.status(400).json({
            success: false,
            message: 'Student with this email already exists'
          });
        }
      }

      const updatedStudent = await prisma.student.update({
        where: { id: parseInt(id) },
        data: {
          rollNo: rollNo || student.rollNo,
          name: name || student.name,
          email: email || student.email,
          parentEmail: parentEmail || student.parentEmail,
          className: className || student.className,
          phone: phone || student.phone,
          address: address || student.address
        }
      });

      res.json({
        success: true,
        message: 'Student updated successfully',
        data: updatedStudent
      });
    } catch (error) {
      console.error('Error updating student:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating student',
        error: error.message
      });
    }
  }

  // DELETE /api/students/:id - Delete student (soft delete)
  async deleteStudent(req, res) {
    try {
      const { id } = req.params;
      const student = await prisma.student.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      // Soft delete - set isActive to false
      await prisma.student.update({
        where: { id: parseInt(id) },
        data: { isActive: false }
      });

      res.json({
        success: true,
        message: 'Student deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting student:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting student',
        error: error.message
      });
    }
  }
}

module.exports = new StudentController();

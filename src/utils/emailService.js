const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // Use App Password for Gmail
      }
    });
  }

  async sendAbsenceNotification(student, subject = 'General') {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: student.parentEmail,
        subject: 'Attendance Notification',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
              <h2 style="color: #dc3545; text-align: center;">Attendance Notification</h2>
              <div style="background-color: white; padding: 20px; border-radius: 8px; margin-top: 20px;">
                <p style="font-size: 16px; color: #333;">
                  Dear Parent/Guardian,
                </p>
                <p style="font-size: 16px; color: #333;">
                  This is to inform you that your child <strong>${student.name}</strong> 
                  (Roll No: ${student.rollNo}) has been marked <strong style="color: #dc3545;">ABSENT</strong> 
                  in today's <strong>${subject}</strong> class.
                </p>
                <p style="font-size: 16px; color: #333;">
                  Please contact the school if you have any questions or concerns.
                </p>
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                  <p style="font-size: 14px; color: #666;">
                    Best regards,<br>
                    Student Attendance Management System
                  </p>
                </div>
              </div>
            </div>
          </div>
        `
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Error sending email:', error);
      return { success: false, error: error.message };
    }
  }

  async sendCustomEmail(to, subject, message) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: to,
        subject: subject,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
              <h2 style="color: #007bff; text-align: center;">${subject}</h2>
              <div style="background-color: white; padding: 20px; border-radius: 8px; margin-top: 20px;">
                <p style="font-size: 16px; color: #333;">
                  ${message}
                </p>
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                  <p style="font-size: 14px; color: #666;">
                    Best regards,<br>
                    Student Attendance Management System
                  </p>
                </div>
              </div>
            </div>
          </div>
        `
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Error sending email:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailService();

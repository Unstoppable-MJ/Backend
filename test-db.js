const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'student_attendance'
    });

    console.log('✅ Database connection successful!');
    await connection.end();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    // Try without database first
    try {
      const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || ''
      });

      console.log('✅ MySQL server is running, but database might not exist');
      console.log('Creating database...');
      
      await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'student_attendance'}`);
      console.log('✅ Database created successfully!');
      
      await connection.end();
    } catch (createError) {
      console.error('❌ Failed to create database:', createError.message);
    }
  }
}

testConnection();

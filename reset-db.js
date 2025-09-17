const mysql = require('mysql2/promise');
require('dotenv').config();

async function resetDatabase() {
  try {
    // Connect to MySQL without specifying database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log('✅ Connected to MySQL server');

    // Drop and recreate database
    await connection.execute(`DROP DATABASE IF EXISTS ${process.env.DB_NAME || 'student_attendance'}`);
    console.log('✅ Dropped existing database');

    await connection.execute(`CREATE DATABASE ${process.env.DB_NAME || 'student_attendance'}`);
    console.log('✅ Created fresh database');

    await connection.end();
    console.log('✅ Database reset completed successfully!');
    
  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
  }
}

resetDatabase();

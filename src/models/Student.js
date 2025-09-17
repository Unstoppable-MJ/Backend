const { DataTypes } = require('sequelize');
const sequelize = require('./database');

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  rollNo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    field: 'roll_no'
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  parentEmail: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'parent_email',
    validate: {
      isEmail: true
    }
  },
  className: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'class_name'
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'students',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Student;

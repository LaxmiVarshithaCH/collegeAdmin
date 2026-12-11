const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    facultyId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      match: /^[A-Z0-9-]{4,20}$/,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^\d{10}$/,
    },
    department: {
      type: String,
      required: true,
      enum: ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'MBA', 'Science', 'Humanities'],
    },
    designation: {
      type: String,
      required: true,
      enum: ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'],
    },
    qualification: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
      validate: Number.isInteger,
    },
    joiningDate: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return value <= new Date();
        },
        message: 'Joining date cannot be in the future',
      },
    },
    status: {
      type: String,
      enum: ['Active', 'On Leave', 'Retired'],
      default: 'Active',
    },
  },
  { timestamps: true, versionKey: false },
);

module.exports = (connection) => connection.model('Faculty', facultySchema);

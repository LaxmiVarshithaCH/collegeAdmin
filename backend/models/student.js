const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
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
    course: {
      type: String,
      required: true,
      enum: ['B.Tech', 'BCA', 'B.Sc', 'B.Com', 'M.Tech', 'MCA', 'M.Sc', 'MBA'],
    },
    year: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
      validate: Number.isInteger,
    },
    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
      validate: Number.isInteger,
    },
    gender: {
      type: String,
      required: true,
      enum: ['Female', 'Male', 'Other'],
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Graduated'],
      default: 'Active',
    },
    address: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 250,
    },
  },
  { timestamps: true, versionKey: false },
);

module.exports = (connection) => connection.model('Student', studentSchema);

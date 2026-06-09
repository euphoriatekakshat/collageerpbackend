const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  // Personal Info
  name: { type: String, required: true, trim: true },
  rollNo: { type: String, required: true, unique: true, trim: true },
  enrollmentNo: { type: String, unique: true, sparse: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  dateOfBirth: { type: Date },
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  photo: { type: String },
  address: { type: String },
  aadharNo: { type: String },
  category: { type: String, enum: ['general', 'obc', 'sc', 'st', 'ews'] },

  // Academic Info
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  semester: { type: Number, required: true, min: 1, max: 8 },
  section: { type: String },
  academicYear: { type: String }, // e.g. "2024-25"
  admissionYear: { type: Number },
  batch: { type: String }, // e.g. "2021-2025"
  course: { type: String }, // B.Tech, BCA, MBA etc.

  // Parent/Guardian
  parentName: { type: String },
  parentPhone: { type: String },
  parentEmail: { type: String },
  parentOccupation: { type: String },
  guardianName: { type: String },
  guardianPhone: { type: String },

  // Finance
  scholarshipStatus: {
    type: String,
    enum: ['none', 'applied', 'approved', 'disbursed', 'rejected'],
    default: 'none'
  },
  scholarshipAmount: { type: Number, default: 0 },

  // Hostel & Transport
  hostelResident: { type: Boolean, default: false },
  hostelRoom: { type: String },
  transportRoute: { type: String },

  // Status
  isActive: { type: Boolean, default: true },
  passoutYear: { type: Number },
  status: {
    type: String,
    enum: ['active', 'passout', 'detained', 'dropped'],
    default: 'active'
  },

  // User account reference
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
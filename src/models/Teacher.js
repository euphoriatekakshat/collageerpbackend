const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  employeeId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  dateOfBirth: { type: Date },
  photo: { type: String },
  address: { type: String },
  aadharNo: { type: String },

  // Academic
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  designation: {
    type: String,
    enum: [
      'professor', 'associate_professor', 'assistant_professor',
      'lecturer', 'senior_lecturer', 'visiting_faculty', 'hod'
    ],
    required: true
  },
  qualification: { type: String }, // PhD, M.Tech, M.Sc
  specialization: { type: String },
  experience: { type: Number }, // years
  joiningDate: { type: Date },

  // Subjects they teach
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],

  // Class in-charge
  classInCharge: {
    semester: Number,
    section: String,
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }
  },

  isActive: { type: Boolean, default: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);
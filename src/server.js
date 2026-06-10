const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/db');

// Route imports
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const attendanceRoutes = require('./routes/attendance.js');
const marksRoutes = require('./routes/marks');
const timetableRoutes = require('./routes/timetable');
const feeRoutes = require('./routes/fees');
const assignmentRoutes = require('./routes/assignments');
const examRoutes = require('./routes/exams');
const noticeRoutes = require('./routes/notices');
const reportRoutes = require('./routes/reports');
const departmentRoutes = require('./routes/departments');
const leaveRoutes = require('./routes/leaves');
const placementRoutes = require('./routes/placements');

const app = express();

// Connect to MongoDB
connectDB();

// Security
app.use(helmet());

// Rate limiting
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 200,
//   message: { success: false, message: 'Too many requests, please try again later.' }
// });
// app.use('/api/', limiter);

// CORS
// app.use(cors({
//   origin: process.env.FRONTEND_URL || 'http://localhost:5173',
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
//   allowedHeaders: ['Content-Type', 'Authorization']
// }));


const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4200",
  "https://collageerpfrontend.onrender.com"
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logger (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static files (uploads)
app.use('/uploads', express.static('uploads'));

// ============ API ROUTES ============


console.log('authRoutes', typeof authRoutes);
console.log('userRoutes', typeof userRoutes);
console.log('studentRoutes', typeof studentRoutes);
console.log('teacherRoutes', typeof teacherRoutes);
console.log('attendanceRoutes', typeof attendanceRoutes);
console.log('marksRoutes', typeof marksRoutes);
console.log('timetableRoutes', typeof timetableRoutes);
console.log('feeRoutes', typeof feeRoutes);
console.log('assignmentRoutes', typeof assignmentRoutes);
console.log('examRoutes', typeof examRoutes);
console.log('noticeRoutes', typeof noticeRoutes);
console.log('reportRoutes', typeof reportRoutes);
console.log('departmentRoutes', typeof departmentRoutes);
console.log('leaveRoutes', typeof leaveRoutes);
console.log('placementRoutes', typeof placementRoutes);


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/placements', placementRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'College ERP API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 500;
  console.log(err)
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 College ERP Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
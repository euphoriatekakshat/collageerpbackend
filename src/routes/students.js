// students.js
const express = require('express');
const r = express.Router();
const c = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

r.use(protect);
r.get('/stats', authorize('super_admin','college_admin','hod'), c.getStudentStats);
r.route('/')
  .get(authorize('super_admin','college_admin','hod','teacher','exam_controller','accounts_admin'), c.getAllStudents)
  .post(authorize('super_admin','college_admin'), c.createStudent);
r.route('/:id')
  .get(c.getStudent)
  .put(authorize('super_admin','college_admin'), c.updateStudent)
  .delete(authorize('super_admin','college_admin'), c.deleteStudent);

module.exports = r;
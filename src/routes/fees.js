const express = require('express');
const r = express.Router();
const c = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/auth');

r.use(protect);
r.get('/report', authorize('super_admin','college_admin','accounts_admin'), c.getFeeReport);
r.get('/defaulters', authorize('super_admin','college_admin','accounts_admin'), c.getFeeDefaulters);
r.post('/generate-challan', authorize('super_admin','college_admin','accounts_admin'), c.generateChallan);
r.post('/collect', authorize('accounts_admin','super_admin','college_admin'), c.collectFee);
r.get('/student/:studentId', c.getStudentFees);

module.exports = r;
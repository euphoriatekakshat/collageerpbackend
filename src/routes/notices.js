const { Notice } = require('../models/index');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const noticeRouter = express.Router();
noticeRouter.use(protect);
noticeRouter.get('/', async (req, res) => {
  try {
    const userRole = req.user.role;
    const notices = await Notice.find({
      isActive: true,
      $or: [{ targetRoles: { $in: [userRole] } }, { targetRoles: { $size: 0 } }],
    }).populate('postedBy','name role').sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: notices });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
noticeRouter.post('/', authorize('super_admin','college_admin','hod','teacher'), async (req, res) => {
  try {
    const notice = await Notice.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ success: true, data: notice });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
noticeRouter.delete('/:id', authorize('super_admin','college_admin','hod'), async (req, res) => {
  try {
    await Notice.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Notice removed' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = noticeRouter;
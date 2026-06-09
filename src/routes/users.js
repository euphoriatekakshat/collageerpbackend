const User = require('../models/User');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const userRouter = express.Router();

userRouter.use(protect, authorize('super_admin','college_admin'));
userRouter.get('/', async (req, res) => {
  try {
    const { role, isActive } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    const data = await User.find(filter).populate('department','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.put('/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
userRouter.put('/:id/reset-password', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('+password');
    user.password = req.body.newPassword || 'password123';
    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = userRouter;
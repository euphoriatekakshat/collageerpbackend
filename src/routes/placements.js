const { Placement } = require('../models/index');
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const placementRouter = express.Router();
placementRouter.use(protect);
placementRouter.get('/', async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    const data = await Placement.find(filter).populate('eligibleDepartments','name').populate('postedBy','name');
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
placementRouter.post('/', authorize('super_admin','college_admin','placement_officer'), async (req, res) => {
  try {
    const p = await Placement.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ success: true, data: p });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
placementRouter.post('/:id/apply', authorize('student'), async (req, res) => {
  try {
    const p = await Placement.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Not found' });
    if (!p.appliedStudents.includes(req.user.studentRef)) {
      p.appliedStudents.push(req.user.studentRef);
      await p.save();
    }
    res.json({ success: true, message: 'Applied successfully' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = placementRouter;
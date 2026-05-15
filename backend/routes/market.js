const router = require('express').Router();
const Market = require('../models/Market');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const prices = await Market.find({ user: req.user.id }).sort({ updatedDate: -1 });
    res.json(prices);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const price = new Market({ ...req.body, user: req.user.id });
    await price.save();
    res.status(201).json(price);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update market price record
router.put('/:id', auth, async (req, res) => {
  try {
    const price = await Market.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!price) return res.status(404).json({ message: 'Record not found' });
    res.json(price);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const price = await Market.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!price) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

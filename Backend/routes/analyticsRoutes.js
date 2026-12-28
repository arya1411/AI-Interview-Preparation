const express = require('express');
const { getActivity, getAnalytics, getWeakTopics } = require('../controllers/analyticsController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, getAnalytics);
router.get('/activity', protect, getActivity);
router.get('/weak-topics', protect, getWeakTopics);

module.exports = router;

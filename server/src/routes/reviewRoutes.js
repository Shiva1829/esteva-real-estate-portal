const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/reviewController');

const router = express.Router();

router.get('/', ctrl.getReviews);
router.use(protect);
router.post('/', ctrl.createReview);
router.delete('/:id', ctrl.deleteReview);

module.exports = router;

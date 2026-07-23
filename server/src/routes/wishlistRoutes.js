const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/wishlistController');

const router = express.Router();
router.use(protect);

router.get('/', ctrl.getMyWishlist);
router.post('/:propertyId', ctrl.addToWishlist);
router.delete('/:propertyId', ctrl.removeFromWishlist);

module.exports = router;

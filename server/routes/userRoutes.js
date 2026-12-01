const express = require('express');
const router = express.Router();
const { getUserProfile, updateMyProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.put('/me', protect, updateMyProfile);
router.get('/:id', getUserProfile);

module.exports = router;

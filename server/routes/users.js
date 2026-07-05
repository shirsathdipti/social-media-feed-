const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  followUser,
  getUsers
} = require('../controllers/userController');

router.get('/', auth, getUsers);
router.get('/:id', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/:id/follow', auth, followUser);

module.exports = router;
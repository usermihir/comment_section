const express = require('express');
const { searchUsers, getUserProfile } = require('../controllers/usersController');

const router = express.Router();

router.get('/users', searchUsers); // /api/users?q=
router.get('/users/:userId', getUserProfile);

module.exports = router;



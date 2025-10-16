const express = require('express');
const { togglePostLike, toggleCommentLike } = require('../controllers/likesController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/posts/:postId/like', authMiddleware, togglePostLike);
router.post('/comments/:commentId/like', authMiddleware, toggleCommentLike);

module.exports = router;



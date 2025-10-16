const express = require('express');
const { addComment, getComments } = require('../controllers/commentsController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/posts/:postId/comments - add comment (must be logged in)
router.post('/:postId/comments', authMiddleware, addComment);

// GET /api/posts/:postId/comments - list comments for a post
router.get('/:postId/comments', getComments);

module.exports = router;



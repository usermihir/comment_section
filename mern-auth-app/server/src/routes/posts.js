const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createPost, getMyPosts, getUserPosts } = require('../controllers/postsController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// ensure uploads dir exists
const uploadsDir = path.join(process.cwd(), 'mern-auth-app', 'server', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
	destination: function (req, file, cb) { cb(null, uploadsDir); },
	filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_')); }
});
const upload = multer({ storage });

// POST /api/posts - create a post (must be logged in)
router.post('/', authMiddleware, upload.single('image'), createPost);

// GET /api/posts - get posts for logged-in user
router.get('/', authMiddleware, getMyPosts);

// GET /api/users/:userId/posts - get posts for specific user
router.get('/user/:userId', getUserPosts);

module.exports = router;



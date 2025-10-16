const Post = require('../models/Post');

// Create a new post (logged-in user)
exports.createPost = async (req, res) => {
	try {
		const userId = req.user?.id || req.user?._id;
		if (!userId) return res.status(401).json({ message: 'Unauthorized' });
		const { content } = req.body;
		const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
		if (!imageUrl && (!content || !content.trim())) {
			return res.status(400).json({ message: 'Content or image is required' });
		}
		const post = await Post.create({ user: userId, content: (content || '').trim(), imageUrl });
		return res.status(201).json(post);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to create post' });
	}
};

// Get all posts for the logged-in user
exports.getMyPosts = async (req, res) => {
	try {
		const userId = req.user?.id || req.user?._id;
		if (!userId) return res.status(401).json({ message: 'Unauthorized' });
		const posts = await Post.find({ user: userId }).sort({ createdAt: -1 });
		return res.json(posts);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to fetch posts' });
	}
};

// Get all posts for a specific user id
exports.getUserPosts = async (req, res) => {
	try {
		const { userId } = req.params;
		const posts = await Post.find({ user: userId }).sort({ createdAt: -1 });
		return res.json(posts);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to fetch user posts' });
	}
};



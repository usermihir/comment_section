const Comment = require('../models/Comment');

// Add a comment to a specific post (logged-in user)
exports.addComment = async (req, res) => {
	try {
		const userId = req.user?.id || req.user?._id;
		if (!userId) return res.status(401).json({ message: 'Unauthorized' });
		const { postId } = req.params;
		const { content, parentCommentId } = req.body;
		if (!content || !content.trim()) {
			return res.status(400).json({ message: 'Content is required' });
		}
		const comment = await Comment.create({
			post: postId,
			user: userId,
			content: content.trim(),
			parentComment: parentCommentId || null,
		});
		return res.status(201).json(comment);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to add comment' });
	}
};

// Get all comments for a specific post
exports.getComments = async (req, res) => {
	try {
		const { postId } = req.params;
		const comments = await Comment.find({ post: postId }).sort({ createdAt: 1 });
		return res.json(comments);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to fetch comments' });
	}
};



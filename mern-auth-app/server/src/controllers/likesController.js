const Like = require('../models/Like');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

exports.togglePostLike = async (req, res) => {
	try {
		const userId = req.user?.id || req.user?._id;
		if (!userId) return res.status(401).json({ message: 'Unauthorized' });
		const { postId } = req.params;

		const existing = await Like.findOne({ user: userId, post: postId });
		if (existing) {
			await existing.remove();
			await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } });
			return res.json({ liked: false });
		}
		await Like.create({ user: userId, post: postId });
		await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } });
		return res.json({ liked: true });
	} catch (err) {
		return res.status(500).json({ message: 'Failed to toggle like' });
	}
};

exports.toggleCommentLike = async (req, res) => {
	try {
		const userId = req.user?.id || req.user?._id;
		if (!userId) return res.status(401).json({ message: 'Unauthorized' });
		const { commentId } = req.params;

		const existing = await Like.findOne({ user: userId, comment: commentId });
		if (existing) {
			await existing.remove();
			await Comment.findByIdAndUpdate(commentId, { $inc: { likesCount: -1 } });
			return res.json({ liked: false });
		}
		await Like.create({ user: userId, comment: commentId });
		await Comment.findByIdAndUpdate(commentId, { $inc: { likesCount: 1 } });
		return res.json({ liked: true });
	} catch (err) {
		return res.status(500).json({ message: 'Failed to toggle like' });
	}
};



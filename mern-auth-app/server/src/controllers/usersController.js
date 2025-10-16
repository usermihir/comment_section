const User = require('../models/User');

exports.searchUsers = async (req, res) => {
	try {
		const q = (req.query.q || '').trim();
		if (!q) return res.json([]);
		const regex = new RegExp(q, 'i');
		const users = await User.find({ name: regex }).select('_id name email').limit(20);
		return res.json(users);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to search users' });
	}
};

exports.getUserProfile = async (req, res) => {
	try {
		const { userId } = req.params;
		const user = await User.findById(userId).select('_id name email createdAt');
		if (!user) return res.status(404).json({ message: 'User not found' });
		return res.json(user);
	} catch (err) {
		return res.status(500).json({ message: 'Failed to fetch user' });
	}
};



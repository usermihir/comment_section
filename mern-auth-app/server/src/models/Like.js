const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
	{
		user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null },
		comment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
	},
	{ timestamps: true }
);

likeSchema.index({ user: 1, post: 1 }, { unique: true, partialFilterExpression: { post: { $type: 'objectId' } } });
likeSchema.index({ user: 1, comment: 1 }, { unique: true, partialFilterExpression: { comment: { $type: 'objectId' } } });

const Like = mongoose.model('Like', likeSchema);
module.exports = Like;



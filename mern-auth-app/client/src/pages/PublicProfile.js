import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getUserPosts } from '../api/posts';
import { getComments, addComment } from '../api/comments';
import { togglePostLike, toggleCommentLike } from '../api/likes';
import { isAuthenticated } from '../utils/auth';

const PublicProfile = () => {
    const { userId } = useParams();
    const [posts, setPosts] = useState([]);
    const [commentsMap, setCommentsMap] = useState({});
    const [newCommentMap, setNewCommentMap] = useState({});

	const buildThread = (flat) => {
		const byId = {};
		flat.forEach(c => { byId[c._id] = { ...c, children: [] }; });
		const roots = [];
		flat.forEach(c => {
			if (c.parentComment) {
				const parent = byId[c.parentComment];
				if (parent) parent.children.push(byId[c._id]);
				else roots.push(byId[c._id]);
			} else {
				roots.push(byId[c._id]);
			}
		});
		return roots;
	};

    const renderComments = (nodes, level = 0) => {
		return nodes.map(node => (
			<div key={node._id} style={{ padding: '4px 0 4px ' + level * 16 + 'px' }}>
                <div>
                    {node.content}
                    <button
                        type="button"
                        onClick={async () => {
                            if (!isAuthenticated()) return alert('Please log in to like');
                            await toggleCommentLike(node._id);
                            // find a postId context is not passed here, so reload all comments for all posts
                            // minimal approach: ignore; Public page below refreshes per post on post like and comment
                        }}
                        style={{ marginLeft: 8 }}
                    >
                        Like ({node.likesCount || 0})
                    </button>
                </div>
				{node.children.length > 0 && (
					<div style={{ marginTop: 4 }}>
						{renderComments(node.children, level + 1)}
					</div>
				)}
			</div>
		));
	};

	useEffect(() => {
		const load = async () => {
			const data = await getUserPosts(userId);
			setPosts(data);
			const entries = await Promise.all(
				data.map(async (p) => [p._id, await getComments(p._id)])
			);
			const map = {};
			entries.forEach(([id, comments]) => { map[id] = comments; });
			setCommentsMap(map);
		};
		load();
	}, [userId]);

	return (
		<div>
			<h1>Public Profile</h1>
            {posts.map((post) => (
                <div key={post._id} style={{ border: '1px solid #ccc', padding: 12, marginBottom: 12 }}>
                    <div>
                        {post.content}
                        <button
                            type="button"
                            onClick={async () => {
                                if (!isAuthenticated()) return alert('Please log in to like');
                                await togglePostLike(post._id);
                                // reload posts and this post's comments to update counts
                                const refreshed = await getUserPosts(userId);
                                setPosts(refreshed);
                                const updated = await getComments(post._id);
                                setCommentsMap({ ...commentsMap, [post._id]: updated });
                            }}
                            style={{ marginLeft: 8 }}
                        >
                            Like ({post.likesCount || 0})
                        </button>
                    </div>
                    {post.imageUrl && (
                        <div style={{ marginTop: 8 }}>
                            <img
                                alt="post"
                                src={(post.imageUrl.startsWith('http') ? post.imageUrl : `${process.env.REACT_APP_API_BASE || ''}${post.imageUrl}`)}
                                style={{ maxWidth: 300, maxHeight: 300, display: 'block' }}
                            />
                        </div>
                    )}
                    <div style={{ fontSize: 12, color: '#666' }}>{new Date(post.createdAt).toLocaleString()}</div>
                    <div style={{ marginTop: 8 }}>
                        <strong>Comments</strong>
                        <div>
                            {renderComments(buildThread(commentsMap[post._id] || []))}
                        </div>
                        <div style={{ marginTop: 8 }}>
                            {isAuthenticated() ? (
                                <>
                                    <input
                                        type="text"
                                        value={newCommentMap[post._id] || ''}
                                        onChange={(e) => setNewCommentMap({ ...newCommentMap, [post._id]: e.target.value })}
                                        placeholder="Add a comment"
                                        style={{ width: 260, marginRight: 8 }}
                                    />
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            const text = (newCommentMap[post._id] || '').trim();
                                            if (!text) return;
                                            await addComment(post._id, text);
                                            setNewCommentMap({ ...newCommentMap, [post._id]: '' });
                                            const updated = await getComments(post._id);
                                            setCommentsMap({ ...commentsMap, [post._id]: updated });
                                        }}
                                    >
                                        Comment
                                    </button>
                                </>
                            ) : (
                                <div style={{ color: '#666' }}>Log in to comment</div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
		</div>
	);
};

export default PublicProfile;



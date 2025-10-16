import React, { useEffect, useState } from 'react';
import { createPost, getMyPosts } from '../api/posts';
import { addComment, getComments } from '../api/comments';
import { togglePostLike, toggleCommentLike } from '../api/likes';
import { searchUsers } from '../api/users';
import { useHistory } from 'react-router-dom';

const Dashboard = () => {
    const [content, setContent] = useState('');
    const [file, setFile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [commentsMap, setCommentsMap] = useState({});
    const [newCommentMap, setNewCommentMap] = useState({});
    const [replyOpenMap, setReplyOpenMap] = useState({});
    const [replyTextMap, setReplyTextMap] = useState({});
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const history = useHistory();

    const loadPosts = async () => {
        const data = await getMyPosts();
        setPosts(data);
        // Preload comments for each post
        const entries = await Promise.all(
            data.map(async (p) => [p._id, await getComments(p._id)])
        );
        const map = {};
        entries.forEach(([id, comments]) => { map[id] = comments; });
        setCommentsMap(map);
    };

    useEffect(() => { loadPosts(); }, []);

    const onCreate = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        await createPost(content.trim(), file);
        setContent('');
        setFile(null);
        await loadPosts();
    };

    const onSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setSearching(true);
        try {
            const users = await searchUsers(query.trim());
            setResults(users);
        } finally {
            setSearching(false);
        }
    };

    const onAddComment = async (postId) => {
        const text = (newCommentMap[postId] || '').trim();
        if (!text) return;
        await addComment(postId, text);
        setNewCommentMap({ ...newCommentMap, [postId]: '' });
        const updated = await getComments(postId);
        setCommentsMap({ ...commentsMap, [postId]: updated });
    };

    const onReply = async (postId, parentId) => {
        const text = (replyTextMap[parentId] || '').trim();
        if (!text) return;
        await addComment(postId, text, parentId);
        setReplyTextMap({ ...replyTextMap, [parentId]: '' });
        setReplyOpenMap({ ...replyOpenMap, [parentId]: false });
        const updated = await getComments(postId);
        setCommentsMap({ ...commentsMap, [postId]: updated });
    };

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

    const renderComments = (postId, nodes, level = 0) => {
        return nodes.map(node => (
            <div key={node._id} style={{ padding: '4px 0 4px ' + level * 16 + 'px' }}>
                <div>
                    {node.content}
                    <button type="button" onClick={async () => { await toggleCommentLike(node._id); const updated = await getComments(postId); setCommentsMap({ ...commentsMap, [postId]: updated }); }} style={{ marginLeft: 8 }}>Like ({node.likesCount || 0})</button>
                </div>
                <button type="button" onClick={() => setReplyOpenMap({ ...replyOpenMap, [node._id]: !replyOpenMap[node._id] })} style={{ marginTop: 4 }}>Reply</button>
                {replyOpenMap[node._id] && (
                    <div style={{ marginTop: 4 }}>
                        <input
                            type="text"
                            value={replyTextMap[node._id] || ''}
                            onChange={(e) => setReplyTextMap({ ...replyTextMap, [node._id]: e.target.value })}
                            placeholder="Write a reply"
                            style={{ width: 240, marginRight: 8 }}
                        />
                        <button type="button" onClick={() => onReply(postId, node._id)}>Post Reply</button>
                    </div>
                )}
                {node.children.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                        {renderComments(postId, node.children, level + 1)}
                    </div>
                )}
            </div>
        ));
    };

    return (
        <div>
            <h1>Dashboard</h1>
            <form onSubmit={onCreate} style={{ marginBottom: 16 }}>
                <input
                    type="text"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What's on your mind?"
                    style={{ width: 300, marginRight: 8 }}
                />
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} style={{ marginRight: 8 }} />
                <button type="submit">Post</button>
            </form>

            <div style={{ marginBottom: 16 }}>
                <h3>Find users</h3>
                <form onSubmit={onSearch}>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by name"
                        style={{ width: 260, marginRight: 8 }}
                    />
                    <button type="submit">Search</button>
                </form>
                <div style={{ marginTop: 8 }}>
                    {searching ? 'Searching...' : results.map(u => (
                        <div key={u._id} style={{ padding: 8, borderBottom: '1px solid #eee', cursor: 'pointer' }} onClick={() => history.push(`/users/${u._id}`)}>
                            <div style={{ fontWeight: 'bold' }}>{u.name}</div>
                            <div style={{ fontSize: 12, color: '#666' }}>{u.email}</div>
                        </div>
                    ))}
                </div>
            </div>

            {posts.map((post) => (
                <div key={post._id} style={{ border: '1px solid #ccc', padding: 12, marginBottom: 12 }}>
                    <div>
                        {post.content}
                        <button type="button" onClick={async () => { await togglePostLike(post._id); await loadPosts(); }} style={{ marginLeft: 8 }}>Like ({post.likesCount || 0})</button>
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
                            {renderComments(post._id, buildThread(commentsMap[post._id] || []))}
                        </div>
                        <div style={{ marginTop: 8 }}>
                            <input
                                type="text"
                                value={newCommentMap[post._id] || ''}
                                onChange={(e) => setNewCommentMap({ ...newCommentMap, [post._id]: e.target.value })}
                                placeholder="Add a comment"
                                style={{ width: 260, marginRight: 8 }}
                            />
                            <button type="button" onClick={() => onAddComment(post._id)}>Comment</button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Dashboard;
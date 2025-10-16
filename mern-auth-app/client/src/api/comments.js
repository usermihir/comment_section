import axios from 'axios';
import { getToken } from '../utils/auth';
const API_BASE = process.env.REACT_APP_API_BASE || '';

const API_URL = `${API_BASE}/api/posts`;

export const addComment = async (postId, content, parentCommentId) => {
	const token = getToken();
	const res = await axios.post(`${API_URL}/${postId}/comments`, {
		content,
		parentCommentId,
	}, {
		headers: { Authorization: `Bearer ${token}` },
	});
	return res.data;
};

export const getComments = async (postId) => {
	const res = await axios.get(`${API_URL}/${postId}/comments`);
	return res.data;
};



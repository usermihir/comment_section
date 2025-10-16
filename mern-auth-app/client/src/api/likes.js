import axios from 'axios';
import { getToken } from '../utils/auth';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const API_URL = `${API_BASE}/api`;

export const togglePostLike = async (postId) => {
	const token = getToken();
	const res = await axios.post(`${API_URL}/posts/${postId}/like`, {}, {
		headers: { Authorization: `Bearer ${token}` },
	});
	return res.data;
};

export const toggleCommentLike = async (commentId) => {
	const token = getToken();
	const res = await axios.post(`${API_URL}/comments/${commentId}/like`, {}, {
		headers: { Authorization: `Bearer ${token}` },
	});
	return res.data;
};



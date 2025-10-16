import axios from 'axios';
import { getToken } from '../utils/auth';
const API_BASE = process.env.REACT_APP_API_BASE || '';

const API_URL = `${API_BASE}/api/posts`;

export const createPost = async (content, file) => {
	const token = getToken();
	const form = new FormData();
	if (content) form.append('content', content);
	if (file) form.append('image', file);
	const res = await axios.post(`${API_URL}`, form, {
		headers: { Authorization: `Bearer ${token}` },
	});
	return res.data;
};

export const getMyPosts = async () => {
	const token = getToken();
	const res = await axios.get(`${API_URL}`, {
		headers: { Authorization: `Bearer ${token}` },
	});
	return res.data;
};

export const getUserPosts = async (userId) => {
	const res = await axios.get(`${API_URL}/user/${userId}`);
	return res.data;
};



import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const API_URL = `${API_BASE}/api`;

export const searchUsers = async (q) => {
	const res = await axios.get(`${API_URL}/users`, { params: { q } });
	return res.data;
};

export const getUserProfile = async (userId) => {
	const res = await axios.get(`${API_URL}/users/${userId}`);
	return res.data;
};



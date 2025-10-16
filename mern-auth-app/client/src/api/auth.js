import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const API_URL = `${API_BASE}/api/auth/`;

export const register = async (userData) => {
    const response = await axios.post(`${API_URL}register`, userData);
    return response.data;
};

export const login = async (userData) => {
    const response = await axios.post(`${API_URL}login`, userData);
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('user');
};
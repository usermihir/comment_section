import { useState, useEffect } from 'react';
import { getToken, removeToken, setToken } from '../utils/auth';
import { login as apiLogin } from '../api/auth';

const useAuth = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = getToken();
        if (token) {
            setUser({});
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        const data = await apiLogin(credentials);
        setToken(data.token);
        setUser({ _id: data._id, name: data.name, email: data.email });
    };

    const logout = () => {
        removeToken();
        setUser(null);
    };

    return { user, loading, login, logout };
};

export default useAuth;
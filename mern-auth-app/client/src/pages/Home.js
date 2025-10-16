import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { searchUsers } from '../api/users';

const Home = () => {
    const [query, setQuery] = useState('');
    const history = useHistory();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const onSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setLoading(true);
        try {
            const users = await searchUsers(query.trim());
            setResults(users);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1>Welcome</h1>
            <p>Please log in to search and view users.</p>
        </div>
    );
};

export default Home;
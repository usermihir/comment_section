const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// Register a new user
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'name, email and password are required' });
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ name, email, password });

        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (err) {
        if (err && err.code === 11000) {
            return res.status(400).json({ message: 'User already exists' });
        }
        if (err && err.name === 'ValidationError') {
            const firstError = Object.values(err.errors)?.[0]?.message || 'Validation failed';
            return res.status(400).json({ message: firstError });
        }
        console.error('Register error:', err);
        return res.status(500).json({ message: 'Registration failed' });
    }
};

// Login a user
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            });
        }
        return res.status(401).json({ message: 'Invalid email or password' });
    } catch (err) {
        return res.status(500).json({ message: 'Login failed' });
    }
};
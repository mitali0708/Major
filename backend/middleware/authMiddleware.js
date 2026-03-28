const jwt = require('jsonwebtoken');
const User = require('../models/User');

const isAdmin = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Access Denied: No Token Provided" });

"your_jwt_secret"
        const user = await User.findById(decoded.id);

        if (user && user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ message: "Access Denied: Admins Only" });
        }
    } catch (error) {
        res.status(401).json({ message: "Invalid Token" });
    }
};

module.exports = { isAdmin };
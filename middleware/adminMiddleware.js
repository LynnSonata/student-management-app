module.exports = (req, res, next) => {
    // This runs after authMiddleware, so req.user already exists
    if (req.user && req.user.role === 'admin') {
        next(); // They are an admin, let them through
    } else {
        res.status(403).json({ error: "Access denied. Admins only." });
    }
};
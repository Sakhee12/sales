const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verifies JWT and attaches the user to req.user
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "User not found or deactivated" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

// Restrict route to admins only
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied: admins only" });
  }
  next();
};

// Restrict route to developers only
const developerOnly = (req, res, next) => {
  if (req.user?.role !== "developer") {
    return res.status(403).json({ message: "Access denied: developers only" });
  }
  next();
};

module.exports = { protect, adminOnly, developerOnly };

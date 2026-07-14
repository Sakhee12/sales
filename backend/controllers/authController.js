const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  adminId: user.adminId,
});

// @route POST /api/auth/request-access
// Developer requests access to join the single admin
const requestAccess = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }

    const admin = await User.findOne({ role: "admin" });
    if (!admin) {
      return res.status(500).json({ message: "System error: Admin not found." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const developer = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "developer",
      status: "pending",
      adminId: admin._id,
    });

    return res.status(201).json({
      message: "Access request submitted successfully. Please wait for admin approval.",
      user: sanitizeUser(developer),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error during access request" });
  }
};

// @route POST /api/auth/login
// Shared login for both admin and developer; role comes back from the DB
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "Your account has been deactivated by the admin" });
    }
    
    if (user.role === "developer") {
      if (user.status === "pending") {
        return res.status(403).json({ message: "Your access request is pending admin approval" });
      }
      if (user.status === "rejected") {
        return res.status(403).json({ message: "Your access request was rejected" });
      }
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user);
    return res.status(200).json({
      message: "Login successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error during login" });
  }
};

// @route GET /api/auth/me
const getMe = async (req, res) => {
  return res.status(200).json({ user: sanitizeUser(req.user) });
};

module.exports = { requestAccess, login, getMe };

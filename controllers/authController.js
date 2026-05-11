const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { blacklistToken } = require("../utils/tokenBlacklist");

// Helper to sign an access token
const signAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "5m",
  });
};



// @route  POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }

    const user = await User.create({ name, email, password });

    const accessToken = signAccessToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      accessToken,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const accessToken = signAccessToken(user._id);

    res.json({
      success: true,
      message: "Logged in successfully",
      accessToken,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/logout
const logout = async (req, res) => {
  try {

    // Blacklist current token
    blacklistToken(req.token);

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });

  }
};



// @route  GET /api/auth/me (protected route to get current user info) need to return id name and email only, not password or other sensitive info
const getMe = async (req, res) => {
  try {
res.status(200).json({
  success: true,
  user: {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email
  }
});
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  };
};

module.exports = { register, login, logout, getMe };

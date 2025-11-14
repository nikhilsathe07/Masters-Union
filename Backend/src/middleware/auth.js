// src/middleware/auth.js
const jwt = require("jsonwebtoken");
const { User } = require("../models"); // Import the User model

const { JWT_SECRET } = process.env;

const auth = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res
      .status(401)
      .json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] },
    }); // Exclude password from user object

    if (!user) {
      return res.status(401).json({ message: "Token is not valid." });
    }

    req.user = user; // Attach user object to request
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(400).json({ message: "Token is not valid." });
  }
};

module.exports = auth;

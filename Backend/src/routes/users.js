// src/routes/users.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize"); // Use if needed for specific endpoints
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

// All routes require authentication
router.use(auth);

// GET /api/v1/users - Get all users (Admin only)
router.get("/", authorize("admin"), getUsers); // Use authorize middleware for admin-only routes

// GET /api/v1/users/:id - Get a specific user (Admin or self)
router.get("/:id", getUserById);

// PUT /api/v1/users/:id - Update a user (Admin or self)
router.put("/:id", updateUser);

// DELETE /api/v1/users/:id - Delete a user (Admin only)
router.delete("/:id", authorize("admin"), deleteUser);

module.exports = router;

// src/controllers/userController.js
const { User, Lead } = require("../models");

const getUsers = async (req, res) => {
  try {
    // Admins can see all users, others get forbidden
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Only admins can view all users." });
    }

    const users = await User.findAll({
      attributes: { exclude: ["password"] }, // Never send passwords
    });

    res.json(users);
  } catch (error) {
    console.error("Get Users error:", error);
    res.status(500).json({ message: "Server error fetching users." });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Admins can see any user, others can see their own profile
    if (req.user.role !== "admin" && req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: "Access denied." });
    }

    const user = await User.findByPk(id, {
      attributes: { exclude: ["password"] }, // Never send passwords
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(user);
  } catch (error) {
    console.error("Get User error:", error);
    res.status(500).json({ message: "Server error fetching user." });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    // Authorization: Admins can update anyone, users can update their own profile (except role)
    if (req.user.role !== "admin" && req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: "Access denied." });
    }

    // Prevent non-admins from changing roles
    if (req.user.role !== "admin" && role && role !== req.user.role) {
      return res
        .status(403)
        .json({ message: "Access denied. You cannot change user roles." });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Prepare updates
    const updates = { name, email };
    if (req.user.role === "admin" && role) {
      updates.role = role;
    }

    await user.update(updates);

    // If role changed, emit a notification (optional)
    // if (req.user.role === 'admin' && role && user.role !== role) {
    //    // Emit via Socket.IO
    // }

    res.json({ message: "User updated successfully.", user });
  } catch (error) {
    console.error("Update User error:", error);
    res.status(500).json({ message: "Server error updating user." });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Authorization: Only Admins can delete users
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Only admins can delete users." });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Prevent deletion of the admin user themselves (optional safety check)
    if (user.id === req.user.id) {
      return res
        .status(400)
        .json({ message: "You cannot delete your own account." });
    }

    // TODO: Handle leads owned by this user before deletion (e.g., reassign or delete)
    // Example: Reassign leads to another user or mark as unassigned
    await Lead.update({ owner_id: null }, { where: { owner_id: id } });

    await user.destroy();

    res.json({ message: "User deleted successfully." });
  } catch (error) {
    console.error("Delete User error:", error);
    res.status(500).json({ message: "Server error deleting user." });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};

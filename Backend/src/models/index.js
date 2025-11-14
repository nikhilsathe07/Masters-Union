// src/models/index.js
const { sequelize } = require("../config/database");
const User = require("./User");
const Lead = require("./Lead");
const Activity = require("./Activity");

// Define associations
User.hasMany(Lead, { foreignKey: "owner_id", as: "ownedLeads" });
Lead.belongsTo(User, { foreignKey: "owner_id", as: "owner" });

Lead.hasMany(Activity, { foreignKey: "lead_id" });
Activity.belongsTo(Lead, { foreignKey: "lead_id" });
Activity.belongsTo(User, { foreignKey: "user_id" }); // Assuming user who created the activity

// Sync models with database (use migrations in production)
// sequelize.sync({ alter: true }) // Use { force: true } to drop and recreate tables (dev only)

module.exports = {
  User,
  Lead,
  Activity,
  sequelize, // Export sequelize instance for sync
};

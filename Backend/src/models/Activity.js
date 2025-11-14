// src/models/Activity.js
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Activity = sequelize.define(
  "Activity",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    lead_id: {
      // Foreign key to Lead
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "leads", // 'leads' refers to table name
        key: "id",
      },
    },
    user_id: {
      // Foreign key to User who created the activity
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    type: {
      type: DataTypes.ENUM("note", "call", "meeting", "status_change"),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    details: {
      type: DataTypes.JSONB, // Flexible field for specific activity data
    },
  },
  {
    tableName: "activities",
    timestamps: true, // Adds createdAt and updatedAt
  }
);

module.exports = Activity;

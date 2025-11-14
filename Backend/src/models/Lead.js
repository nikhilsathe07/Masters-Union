// src/models/Lead.js
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Lead = sequelize.define(
  "Lead",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
    },
    company: {
      type: DataTypes.STRING,
    },
    status: {
      type: DataTypes.ENUM(
        "new",
        "contacted",
        "qualified",
        "proposal",
        "won",
        "lost"
      ),
      defaultValue: "new",
    },
    source: {
      type: DataTypes.ENUM("website", "referral", "ad", "other"), // Add more as needed
      defaultValue: "other",
    },
    owner_id: {
      // Foreign key to User
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users", // 'users' refers to table name
        key: "id",
      },
    },
  },
  {
    tableName: "leads",
    timestamps: true, // Adds createdAt and updatedAt
  }
);

module.exports = Lead;

// src/config/database.js
const { Pool } = require("pg");
const { Sequelize } = require("sequelize");

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS, NODE_ENV } = process.env;

const pool = new Pool({
  host: DB_HOST,
  port: DB_PORT,
  database: DB_NAME,
  user: DB_USER,
  password: DB_PASS,
  // Add SSL configuration for production if needed
  ssl:
    NODE_ENV === "production"
      ? { require: true, rejectUnauthorized: false }
      : false,
});

// Using Sequelize for ORM
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: "postgres",
  logging: NODE_ENV === "development" ? console.log : false, // Log queries in development
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

module.exports = { pool, sequelize };

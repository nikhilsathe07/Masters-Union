// src/routes/leads.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
} = require("../controllers/leadController");

// Public route for login/register handled separately
// All routes below require authentication
router.use(auth);

// GET /api/v1/leads - Get all leads (filtered by owner for non-admins)
router.get("/", getLeads);

// GET /api/v1/leads/:id - Get a specific lead
router.get("/:id", getLeadById);

// POST /api/v1/leads - Create a new lead
router.post("/", createLead);

// PUT /api/v1/leads/:id - Update a lead
router.put("/:id", updateLead);

// DELETE /api/v1/leads/:id - Delete a lead
router.delete("/:id", deleteLead);

module.exports = router;

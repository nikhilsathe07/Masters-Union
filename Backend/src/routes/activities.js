// src/routes/activities.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  getActivitiesForLead,
  createActivity,
} = require("../controllers/activityController");

// All routes require authentication
router.use(auth);

// GET /api/v1/activities/lead/:leadId - Get activities for a specific lead
router.get("/lead/:leadId", getActivitiesForLead);

// POST /api/v1/activities - Create a new activity
router.post("/", createActivity);

module.exports = router;

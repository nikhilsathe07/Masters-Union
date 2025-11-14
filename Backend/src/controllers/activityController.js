// src/controllers/activityController.js
const { Activity, Lead, User } = require("../models");

const getActivitiesForLead = async (req, res) => {
  try {
    const { leadId } = req.params; // Use leadId from params

    // Check if lead exists and user has access (similar to getLeadById)
    const lead = await Lead.findByPk(leadId);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }
    if (req.user.role !== "admin" && lead.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Access denied." });
    }

    const activities = await Activity.findAll({
      where: { lead_id: leadId },
      include: [
        {
          model: User,
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["createdAt", "ASC"]], // Order by oldest first for timeline
    });

    res.json(activities);
  } catch (error) {
    console.error("Get Activities error:", error);
    res.status(500).json({ message: "Server error fetching activities." });
  }
};

const createActivity = async (req, res) => {
  try {
    const { lead_id, type, description, details } = req.body;

    // Check if lead exists and user has access
    const lead = await Lead.findByPk(lead_id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }
    if (req.user.role !== "admin" && lead.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Access denied." });
    }

    const activity = await Activity.create({
      lead_id,
      user_id: req.user.id, // Associate with the logged-in user
      type,
      description,
      details: details || null, // Allow null details
    });

    // Emit Socket.IO event for new activity on this lead
    const io = req.app.get("io"); // Get the io instance from the app object
    io.to(`lead-${lead_id}`).emit("activity_added", activity); // Emit to clients watching this specific lead

    res.status(201).json(activity);
  } catch (error) {
    console.error("Create Activity error:", error);
    res.status(500).json({ message: "Server error creating activity." });
  }
};

module.exports = {
  getActivitiesForLead,
  createActivity,
};

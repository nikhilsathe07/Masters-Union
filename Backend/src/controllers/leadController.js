// src/controllers/leadController.js
const { Lead, Activity, User } = require("../models"); // Import related models

const getLeads = async (req, res) => {
  try {
    // Admins can see all leads, others see only their own or assigned leads
    let whereClause = {};
    if (req.user.role !== "admin") {
      whereClause.owner_id = req.user.id;
    }

    const leads = await Lead.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email"], // Only fetch specific user attributes
        },
      ],
      order: [["createdAt", "DESC"]], // Order by newest first
    });

    res.json(leads);
  } catch (error) {
    console.error("Get Leads error:", error);
    res.status(500).json({ message: "Server error fetching leads." });
  }
};

const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await Lead.findByPk(id, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email"],
        },
      ],
    });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    // Authorization check: Only owner or admin can view
    if (req.user.role !== "admin" && lead.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Access denied." });
    }

    res.json(lead);
  } catch (error) {
    console.error("Get Lead error:", error);
    res.status(500).json({ message: "Server error fetching lead." });
  }
};

const createLead = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, company, status, source } =
      req.body;

    // Assign to requesting user if no owner specified (or handle assignment logic)
    const ownerId = req.body.owner_id || req.user.id;

    // Authorization check: Only Admin or Manager can assign to others
    if (
      req.user.role !== "admin" &&
      req.user.role !== "manager" &&
      ownerId !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "You can only create leads for yourself." });
    }

    const lead = await Lead.create({
      first_name,
      last_name,
      email,
      phone,
      company,
      status: status || "new", // Default status
      source: source || "other", // Default source
      owner_id: ownerId,
    });

    // Optionally, create an initial activity record
    await Activity.create({
      lead_id: lead.id,
      user_id: req.user.id, // The user creating the lead
      type: "note",
      description: `Lead created by ${req.user.name}.`,
    });

    // Emit Socket.IO event for new lead
    const io = req.app.get("io"); // Get the io instance from the app object
    io.emit("lead_created", lead); // Emit to all connected clients
    // Or emit specifically to the owner and admins: io.to(`user-${ownerId}`).to('role-admin').emit('lead_created', lead);

    res.status(201).json(lead);
  } catch (error) {
    console.error("Create Lead error:", error);
    res.status(500).json({ message: "Server error creating lead." });
  }
};

const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      email,
      phone,
      company,
      status,
      source,
      owner_id,
    } = req.body;

    const lead = await Lead.findByPk(id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    const previousOwnerId = lead.owner_id; // Store previous owner for notification

    // Authorization check: Only owner, assigned user, or admin can update
    if (req.user.role !== "admin" && lead.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Access denied." });
    }

    // Authorization check for owner change: Only Admin or Manager can change owner
    if (owner_id && req.user.role !== "admin" && req.user.role !== "manager") {
      return res
        .status(403)
        .json({ message: "Only Admin or Manager can reassign leads." });
    }

    const updates = {
      first_name,
      last_name,
      email,
      phone,
      company,
      status,
      source,
    };
    if (req.user.role === "admin" || req.user.role === "manager") {
      updates.owner_id = owner_id; // Allow owner change if authorized
    }

    const updatedLead = await lead.update(updates);

    // Log the update as an activity
    await Activity.create({
      lead_id: lead.id,
      user_id: req.user.id,
      type: "status_change", // Could be more specific like 'update'
      description: `Lead details updated by ${req.user.name}.`,
      details: { updates }, // Store what changed
    });

    // Emit Socket.IO event for lead update
    const io = req.app.get("io"); // Get the io instance from the app object
    io.to(`lead-${lead.id}`).emit("lead_updated", updatedLead); // Emit to clients watching this specific lead
    if (previousOwnerId !== updatedLead.owner_id) {
      // Emit to old owner if ownership changed
      io.to(`user-${previousOwnerId}`).emit("lead_unassigned", {
        leadId: lead.id,
        lead: updatedLead,
      });
      // Emit to new owner
      if (updatedLead.owner_id) {
        io.to(`user-${updatedLead.owner_id}`).emit("lead_assigned", {
          leadId: lead.id,
          lead: updatedLead,
        });
      }
    }

    res.json(updatedLead);
  } catch (error) {
    console.error("Update Lead error:", error);
    res.status(500).json({ message: "Server error updating lead." });
  }
};

const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await Lead.findByPk(id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    const leadId = lead.id; // Store ID before deletion

    // Authorization check: Only owner or admin can delete
    if (req.user.role !== "admin" && lead.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Access denied." });
    }

    await lead.destroy();

    // Emit Socket.IO event for lead deletion
    const io = req.app.get("io"); // Get the io instance from the app object
    io.emit("lead_deleted", { leadId }); // Emit to all, or specifically to owner/admin rooms
    io.to(`lead-${leadId}`).emit("lead_deleted_broadcast", { leadId }); // Notify specific lead room

    res.json({ message: "Lead deleted successfully." });
  } catch (error) {
    console.error("Delete Lead error:", error);
    res.status(500).json({ message: "Server error deleting lead." });
  }
};

module.exports = {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
};

// src/server.js
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./config/database");
const { Server } = require("socket.io"); // Import Socket.IO Server
const http = require("http"); // Import http module

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS Middleware
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? "https://your-frontend-url.com"
        : "http://localhost:3000", // Adjust for your frontend URL
    credentials: true, // Important if you need cookies/sessions
  })
);

// Body Parsing Middleware
app.use(express.json());

// Import Routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users"); // Add user routes
const leadRoutes = require("./routes/leads");
const activityRoutes = require("./routes/activities");

// Create HTTP server instance
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin:
      process.env.NODE_ENV === "production"
        ? "https://your-frontend-url.com"
        : "http://localhost:3000", // Adjust for your frontend URL
    methods: ["GET", "POST"],
  },
});

// Attach Socket.IO instance to app object for use in controllers
app.set("io", io);

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes); // Add user routes
app.use("/api/v1/leads", leadRoutes);
app.use("/api/v1/activities", activityRoutes);

// Basic Route
app.get("/", (req, res) => {
  res.json({ message: "CRM Backend API is running!" });
});

// Error Handling Middleware (should be last)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

// Socket.IO Connection Handling
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Example: Client joins a room based on their user ID
  socket.on("join-user-room", (userId) => {
    if (userId) {
      socket.join(`user-${userId}`);
      console.log(`Socket ${socket.id} joined user-${userId} room`);
    }
  });

  // Example: Client joins a room based on a lead ID (frontend should emit this when viewing a lead)
  socket.on("join-lead-room", (leadId) => {
    if (leadId) {
      socket.join(`lead-${leadId}`);
      console.log(`Socket ${socket.id} joined lead-${leadId} room`);
    }
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});

// Graceful shutdown
const shutdown = async () => {
  console.log("Shutting down gracefully...");
  await sequelize.close();
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

// Sync Database and Start Server
sequelize
  .sync({ alter: true }) // Use { force: true } to drop tables (dev only!)
  .then(() => {
    console.log("Database synced successfully.");
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Unable to sync database:", err);
  });

module.exports = server;

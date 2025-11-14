// src/App.jsx
import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { verifyToken } from "./features/auth/authSlice"; // Import the token verification action
import { io } from "socket.io-client"; // Import Socket.IO client
import { setSocket } from "./utils/socket"; // Import the function to store socket instance

// Import Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import LeadsList from "./pages/LeadsList";
import LeadDetail from "./pages/LeadDetail";
import LeadForm from "./pages/LeadForm";
import UserProfile from "./pages/UserProfile";

// Import Common Components
import Navbar from "./components/common/Navbar";
import Sidebar from "./components/common/Sidebar";

function App() {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Attempt to verify token on app load
    dispatch(verifyToken());
  }, [dispatch]);

  useEffect(() => {
    // Initialize Socket.IO connection when user is authenticated
    if (isAuthenticated && user) {
      // Replace with your backend URL, e.g., 'http://localhost:5000' or production URL
      const socket = io("http://localhost:5000", {
        auth: {
          token: localStorage.getItem("token"), // Send token if needed by backend
        },
      });

      // Store the socket instance globally or in context
      setSocket(socket);

      socket.on("connect", () => {
        console.log("Connected to server via Socket.IO");
        // Optionally join user-specific room
        socket.emit("join-user-room", user.id);
      });

      socket.on("disconnect", () => {
        console.log("Disconnected from server");
      });

      // Listen for real-time updates (example events)
      socket.on("lead_created", (lead) => {
        console.log("New lead created:", lead);
        // Dispatch an action to update Redux state or show a notification
        // dispatch(addLeadToState(lead)); // Example action
      });

      socket.on("lead_updated", (lead) => {
        console.log("Lead updated:", lead);
        // Dispatch an action to update Redux state
        // dispatch(updateLeadInState(lead)); // Example action
      });

      socket.on("activity_added", (activity) => {
        console.log("New activity added:", activity);
        // Dispatch an action to update activities for the relevant lead
        // dispatch(addActivityToState(activity)); // Example action
      });

      // Cleanup on unmount
      return () => {
        socket.off("lead_created");
        socket.off("lead_updated");
        socket.off("activity_added");
        socket.off("connect");
        socket.off("disconnect");
        socket.disconnect();
      };
    }
  }, [isAuthenticated, user]); // Re-run when auth status or user changes

  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    return isAuthenticated ? children : <Navigate to="/login" replace />;
  };

  // Public Route Component (for login, register)
  const PublicRoute = ({ children }) => {
    return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
  };

  return (
    <Router>
      {/* Conditionally render Navbar/Sidebar based on auth status */}
      {isAuthenticated && <Navbar />}
      {isAuthenticated && <Sidebar />}
      <div className={isAuthenticated ? "ml-64 p-4" : "p-4"}>
        {" "}
        {/* Add margin if sidebar is shown */}
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          {/* <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} /> */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads"
            element={
              <ProtectedRoute>
                <LeadsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads/new"
            element={
              <ProtectedRoute>
                <LeadForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads/:id"
            element={
              <ProtectedRoute>
                <LeadDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads/:id/edit"
            element={
              <ProtectedRoute>
                <LeadForm isEdit={true} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />{" "}
          {/* Default route */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;

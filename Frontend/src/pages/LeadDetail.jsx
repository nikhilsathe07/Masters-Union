// src/pages/LeadDetail.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { fetchLeadById } from "../features/leads/leadsSlice";
import {
  fetchActivitiesForLead,
  createActivity,
} from "../features/activities/activitiesSlice";
import { getSocket } from "../utils/socket"; // Import Socket.IO instance

const LeadDetail = () => {
  const { id } = useParams(); // Get lead ID from URL
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    selectedLead: lead,
    loading: leadLoading,
    error: leadError,
  } = useSelector((state) => state.leads);
  const {
    byLeadId: activitiesByLead,
    loading: activitiesLoading,
    error: activitiesError,
  } = useSelector((state) => state.activities);
  const { user } = useSelector((state) => state.auth);

  const [newActivity, setNewActivity] = useState({
    type: "note",
    description: "",
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchLeadById(id));
      dispatch(fetchActivitiesForLead(id)); // Fetch activities for this lead
    }
  }, [dispatch, id]);

  // Listen for real-time activity updates for this specific lead
  useEffect(() => {
    const socket = getSocket();
    if (socket && id) {
      // Join the specific lead room
      socket.emit("join-lead-room", id);

      const handleActivityAdded = (activity) => {
        console.log(
          "Received new activity via Socket.IO for lead",
          id,
          ":",
          activity
        );
        // The Redux state should ideally update automatically if the backend dispatches an action,
        // but if not, you might need to refetch or manually add it to the state here.
        // For now, we assume the fetchActivitiesForLead will keep the state updated or we handle it differently.
        // A more complex setup might involve dispatching an action from here to update the store directly.
        // For simplicity in this example, we rely on the initial fetch and assume real-time updates are handled elsewhere or via refetch.
        // dispatch(addActivityToState(activity)); // If you have such an action
        dispatch(fetchActivitiesForLead(id)); // Refetch to get the latest activity - less efficient but simpler
      };

      socket.on("activity_added", handleActivityAdded);

      return () => {
        socket.off("activity_added", handleActivityAdded);
        // Optionally leave the room when component unmounts
        // socket.emit('leave-lead-room', id); // Backend needs to handle this event if implemented
      };
    }
  }, [id, dispatch]); // Re-run when id changes

  const handleActivityChange = (e) => {
    setNewActivity({ ...newActivity, [e.target.name]: e.target.value });
  };

  const handleActivitySubmit = async (e) => {
    e.preventDefault();
    if (!newActivity.description.trim()) return; // Don't submit empty descriptions

    try {
      await dispatch(
        createActivity({ leadId: id, activityData: newActivity })
      ).unwrap();
      setNewActivity({ type: "note", description: "" }); // Reset form
    } catch (err) {
      console.error("Create activity error:", err);
      // Error is handled by the reducer
    }
  };

  if (leadLoading || activitiesLoading)
    return <div className="text-center p-8">Loading lead details...</div>;
  if (leadError)
    return (
      <div className="text-center p-8 text-red-500">Error: {leadError}</div>
    );
  if (activitiesError) console.error("Activity fetch error:", activitiesError); // Log but don't stop rendering details

  if (!lead) {
    return <div className="text-center p-8">Lead not found.</div>;
  }

  const activities = activitiesByLead[id] || []; // Get activities for the current lead ID

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Lead: {lead.first_name} {lead.last_name}
        </h1>
        <div>
          <button
            onClick={() => navigate(`/leads/${id}/edit`)}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded mr-2"
          >
            Edit
          </button>
          <button
            onClick={() => navigate("/leads")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
          >
            Back to Leads
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Details</h2>
          <p>
            <strong>Email:</strong> {lead.email || "N/A"}
          </p>
          <p>
            <strong>Phone:</strong> {lead.phone || "N/A"}
          </p>
          <p>
            <strong>Company:</strong> {lead.company || "N/A"}
          </p>
          <p>
            <strong>Status:</strong>{" "}
            <span
              className={`px-2 py-1 rounded ${
                lead.status === "won"
                  ? "bg-green-100 text-green-800"
                  : lead.status === "lost"
                  ? "bg-red-100 text-red-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {lead.status}
            </span>
          </p>
          <p>
            <strong>Source:</strong> {lead.source}
          </p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Owner</h2>
          <p>{lead.owner?.name || "Unassigned"}</p>
          <p>{lead.owner?.email || ""}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Timeline</h2>
          {/* Simple representation - could be expanded */}
          <p>Created: {new Date(lead.createdAt).toLocaleString()}</p>
          <p>Updated: {new Date(lead.updatedAt).toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-semibold mb-4">Activity Timeline</h2>
        {activities.length === 0 ? (
          <p>No activities recorded yet.</p>
        ) : (
          <ul className="space-y-2">
            {activities.map((activity) => (
              <li key={activity.id} className="border-b pb-2">
                <div className="flex justify-between">
                  <span className="font-medium">
                    {activity.user?.name || "Unknown User"}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(activity.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm mt-1">
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs ${
                      activity.type === "note"
                        ? "bg-blue-100 text-blue-800"
                        : activity.type === "call"
                        ? "bg-green-100 text-green-800"
                        : activity.type === "meeting"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {activity.type}
                  </span>
                  <p className="mt-1">{activity.description}</p>
                  {activity.details && (
                    <pre className="text-xs bg-gray-100 p-2 mt-1 overflow-x-auto">
                      {JSON.stringify(activity.details, null, 2)}
                    </pre>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Add Activity</h2>
        <form onSubmit={handleActivitySubmit} className="space-y-4">
          <div>
            <label
              htmlFor="type"
              className="block text-sm font-medium text-gray-700"
            >
              Type
            </label>
            <select
              id="type"
              name="type"
              value={newActivity.type}
              onChange={handleActivityChange}
              className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="note">Note</option>
              <option value="call">Call</option>
              <option value="meeting">Meeting</option>
              <option value="status_change">Status Change</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700"
            >
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              value={newActivity.description}
              onChange={handleActivityChange}
              required
              rows="3"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            ></textarea>
          </div>
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Add Activity
          </button>
        </form>
      </div>
    </div>
  );
};

export default LeadDetail;

// src/features/activities/activitiesSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";

// Async Thunk to fetch activities for a specific lead
export const fetchActivitiesForLead = createAsyncThunk(
  "activities/fetchForLead",
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/activities/lead/${leadId}`); // GET /api/v1/activities/lead/:leadId
      return { leadId, activities: response.data }; // Return leadId and activities
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch activities"
      );
    }
  }
);

// Async Thunk to create an activity for a specific lead
export const createActivity = createAsyncThunk(
  "activities/create",
  async ({ leadId, activityData }, { rejectWithValue }) => {
    try {
      const response = await api.post("/activities", {
        ...activityData,
        lead_id: leadId,
      }); // POST /api/v1/activities
      return { leadId, activity: response.data }; // Return leadId and new activity
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create activity"
      );
    }
  }
);

const activitiesSlice = createSlice({
  name: "activities",
  initialState: {
    byLeadId: {}, // Store activities by lead ID: { leadId1: [activity1, activity2], leadId2: [...] }
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Activities for Lead
      .addCase(fetchActivitiesForLead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivitiesForLead.fulfilled, (state, action) => {
        state.loading = false;
        const { leadId, activities } = action.payload;
        state.byLeadId[leadId] = activities; // Store activities under the lead ID
      })
      .addCase(fetchActivitiesForLead.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Activity
      .addCase(createActivity.fulfilled, (state, action) => {
        const { leadId, activity } = action.payload;
        if (!state.byLeadId[leadId]) {
          state.byLeadId[leadId] = [];
        }
        state.byLeadId[leadId].push(activity); // Add new activity to the lead's activity list
      })
      .addCase(createActivity.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError } = activitiesSlice.actions;
export default activitiesSlice.reducer;

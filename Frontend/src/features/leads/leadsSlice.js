// src/features/leads/leadsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";

// Async Thunk to fetch leads
export const fetchLeads = createAsyncThunk(
  "leads/fetchLeads",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/leads"); // GET /api/v1/leads
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch leads"
      );
    }
  }
);

// Async Thunk to fetch a single lead by ID
export const fetchLeadById = createAsyncThunk(
  "leads/fetchLeadById",
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/leads/${leadId}`); // GET /api/v1/leads/:id
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch lead"
      );
    }
  }
);

// Async Thunk to create a lead
export const createLead = createAsyncThunk(
  "leads/createLead",
  async (leadData, { rejectWithValue }) => {
    try {
      const response = await api.post("/leads", leadData); // POST /api/v1/leads
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create lead"
      );
    }
  }
);

// Async Thunk to update a lead
export const updateLead = createAsyncThunk(
  "leads/updateLead",
  async ({ id, leadData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/leads/${id}`, leadData); // PUT /api/v1/leads/:id
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update lead"
      );
    }
  }
);

// Async Thunk to delete a lead
export const deleteLead = createAsyncThunk(
  "leads/deleteLead",
  async (leadId, { rejectWithValue }) => {
    try {
      await api.delete(`/leads/${leadId}`); // DELETE /api/v1/leads/:id
      return leadId; // Return the ID of the deleted lead
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete lead"
      );
    }
  }
);

const leadsSlice = createSlice({
  name: "leads",
  initialState: {
    items: [],
    selectedLead: null, // For storing the currently viewed/edited lead
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedLead: (state, action) => {
      state.selectedLead = action.payload;
    },
    resetSelectedLead: (state) => {
      state.selectedLead = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Leads
      .addCase(fetchLeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload; // Assume backend returns array of leads
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Lead By ID
      .addCase(fetchLeadById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeadById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedLead = action.payload; // Set the fetched lead as selected
      })
      .addCase(fetchLeadById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Lead
      .addCase(createLead.fulfilled, (state, action) => {
        state.items.push(action.payload); // Add the new lead to the list
      })
      .addCase(createLead.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update Lead
      .addCase(updateLead.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (lead) => lead.id === action.payload.id
        );
        if (index !== -1) {
          state.items[index] = action.payload; // Update the lead in the list
        }
        if (state.selectedLead && state.selectedLead.id === action.payload.id) {
          state.selectedLead = action.payload; // Update the selected lead if it's the one being edited
        }
      })
      .addCase(updateLead.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete Lead
      .addCase(deleteLead.fulfilled, (state, action) => {
        state.items = state.items.filter((lead) => lead.id !== action.payload); // Remove the deleted lead from the list
        if (state.selectedLead && state.selectedLead.id === action.payload) {
          state.selectedLead = null; // Clear selected lead if it was the one deleted
        }
      })
      .addCase(deleteLead.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError, setSelectedLead, resetSelectedLead } =
  leadsSlice.actions;
export default leadsSlice.reducer;

// src/features/store.js
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth/authSlice";
import leadsReducer from "./leads/leadsSlice";
import activitiesReducer from "./activities/activitiesSlice"; // Add activities reducer
// import usersReducer from './users/usersSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    leads: leadsReducer,
    activities: activitiesReducer, // Include activities reducer
    // users: usersReducer,
  },
});

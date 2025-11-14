// src/pages/Dashboard.jsx
import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchLeads } from "../features/leads/leadsSlice";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const { items: leads, loading, error } = useSelector((state) => state.leads);
  const { user } = useSelector((state) => state.auth); // Get current user for potential filtering

  useEffect(() => {
    dispatch(fetchLeads());
  }, [dispatch]);

  // Prepare data for charts based on fetched leads
  const statusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  const statusLabels = Object.keys(statusCounts);
  const statusData = Object.values(statusCounts);

  const sourceCounts = leads.reduce((acc, lead) => {
    acc[lead.source] = (acc[lead.source] || 0) + 1;
    return acc;
  }, {});

  const sourceLabels = Object.keys(sourceCounts);
  const sourceData = Object.values(sourceCounts);

  // Chart configurations
  const pieChartConfig = {
    type: "pie",
    data: {
      labels: statusLabels,
      datasets: [
        {
          label: "Lead Status Distribution",
          data: statusData,
          backgroundColor: [
            "rgba(255, 99, 132, 0.5)",
            "rgba(54, 162, 235, 0.5)",
            "rgba(255, 205, 86, 0.5)",
            "rgba(75, 192, 192, 0.5)",
            "rgba(153, 102, 255, 0.5)",
            "rgba(255, 159, 64, 0.5)",
          ],
          borderColor: [
            "rgb(255, 99, 132)",
            "rgb(54, 162, 235)",
            "rgb(255, 205, 86)",
            "rgb(75, 192, 192)",
            "rgb(153, 102, 255)",
            "rgb(255, 159, 64)",
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "top",
        },
        title: {
          display: true,
          text: "Lead Status Distribution",
        },
      },
    },
  };

  const barChartConfig = {
    type: "bar",
    data: {
      labels: sourceLabels,
      datasets: [
        {
          label: "Leads by Source",
          data: sourceData,
          backgroundColor: "rgba(75, 192, 192, 0.5)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      indexAxis: "y", // Makes it a horizontal bar chart
      responsive: true,
      plugins: {
        legend: {
          display: false, // No legend needed for single dataset
        },
        title: {
          display: true,
          text: "Leads by Source",
        },
      },
      scales: {
        x: {
          beginAtZero: true,
        },
      },
    },
  };

  if (loading)
    return <div className="text-center p-8">Loading dashboard...</div>;
  if (error)
    return (
      <div className="text-center p-8 text-red-500">
        Error loading dashboard: {error}
      </div>
    );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <Pie data={pieChartConfig.data} options={pieChartConfig.options} />
        </div>
        <div className="bg-white p-4 rounded shadow">
          <Bar data={barChartConfig.data} options={barChartConfig.options} />
        </div>
      </div>
      <div className="mt-6 bg-white p-4 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Recent Leads</h2>
        <ul>
          {leads.slice(0, 5).map(
            (
              lead // Show last 5 leads
            ) => (
              <li key={lead.id} className="py-2 border-b">
                <span className="font-medium">
                  {lead.first_name} {lead.last_name}
                </span>{" "}
                - <span className="text-gray-600">{lead.status}</span> (Owner:{" "}
                {lead.owner?.name || "N/A"})
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;

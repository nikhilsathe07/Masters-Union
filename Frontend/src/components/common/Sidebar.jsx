// src/components/common/Sidebar.jsx
import React from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation(); // To highlight active link

  // Define links based on role (simplified)
  const links = [
    {
      to: "/dashboard",
      label: "Dashboard",
      roles: ["admin", "manager", "sales_executive"],
    },
    {
      to: "/leads",
      label: "Leads",
      roles: ["admin", "manager", "sales_executive"],
    },
    // Add more links as needed, e.g., Users for Admin
    // { to: '/users', label: 'Users', roles: ['admin'] },
  ];

  const filteredLinks = links.filter((link) => link.roles.includes(user?.role));

  return (
    <div className="w-64 bg-gray-100 text-gray-800 p-4 fixed top-16 left-0 bottom-0 overflow-y-auto">
      <ul className="space-y-2">
        {filteredLinks.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={`block py-2 px-4 rounded ${
                location.pathname === link.to
                  ? "bg-gray-300 font-medium"
                  : "hover:bg-gray-200"
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;

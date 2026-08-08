import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  ArrowLeftRight,
  FileText,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/" },
    { label: "Customers", icon: Users, path: "/customers" },
    { label: "Products", icon: Package, path: "/products" },
    { label: "Stock Movements", icon: ArrowLeftRight, path: "/stock-movements" },
    { label: "Sales Challans", icon: FileText, path: "/challans" },
  ];

  return (
    <aside
      style={{
        width: "240px",
        backgroundColor: "var(--bg-sidebar)",
        borderRight: "1px solid var(--border-color)",
        display: "flex",
        flexDirection: "column",
        minHeight: "calc(100vh - 64px)",
        padding: "1.25rem 0.75rem",
        gap: "0.5rem",
      }}
    >
      <div style={{ padding: "0 0.75rem 0.75rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        Core Modules
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: "0.85rem",
                padding: "0.7rem 0.9rem",
                borderRadius: "var(--radius-md)",
                textDecoration: "none",
                fontSize: "0.9rem",
                fontWeight: isActive ? 600 : 500,
                color: isActive ? "var(--text-white)" : "var(--text-secondary)",
                backgroundColor: isActive ? "rgba(59, 130, 246, 0.15)" : "transparent",
                border: isActive ? "1px solid rgba(59, 130, 246, 0.3)" : "1px solid transparent",
                transition: "all 0.2s ease",
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div style={{ marginTop: "auto", padding: "1rem 0.75rem", borderTop: "1px solid var(--border-color)", fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <div>FundsRoom ERP v1.0</div>
        <div style={{ color: "var(--success)" }}>● System Connected</div>
      </div>
    </aside>
  );
};

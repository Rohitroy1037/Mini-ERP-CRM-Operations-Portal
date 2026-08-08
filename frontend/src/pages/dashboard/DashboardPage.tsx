import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getDashboardMetrics, getRecentActivity } from "../../api/dashboard.api";
import { DashboardMetrics, ActivityItem } from "../../types";
import {
  Users,
  Package,
  AlertTriangle,
  FileText,
  IndianRupee,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [m, act] = await Promise.all([getDashboardMetrics(), getRecentActivity()]);
      setMetrics(m);
      setActivities(act);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
      {/* Welcome Banner */}
      <div
        className="glass-panel"
        style={{
          padding: "1.75rem 2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.35rem" }}>
            <h1 style={{ fontSize: "1.65rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Welcome back, {user?.name}
            </h1>
            <span className={`badge badge-${user?.role?.toLowerCase()}`}>
              {user?.role}
            </span>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.925rem" }}>
            Here is your live inventory, customer, and sales challan overview.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.6rem 1rem",
            borderRadius: "var(--radius-md)",
            backgroundColor: "var(--bg-input)",
            border: "1px solid var(--border-color)",
            color: "var(--text-primary)",
            fontSize: "0.85rem",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
        >
          <RefreshCw size={14} className={loading ? "spin-icon" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
        }}
      >
        {/* Card 1: Total Customers */}
        <div
          className="glass-panel"
          style={{
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Total Customers
            </span>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(59, 130, 246, 0.15)",
                color: "#60a5fa",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Users size={20} />
            </div>
          </div>
          <div style={{ fontSize: "1.85rem", fontWeight: 700 }}>
            {loading ? "..." : metrics?.totalCustomers ?? 0}
          </div>
          <Link
            to="/customers"
            style={{
              fontSize: "0.8rem",
              color: "var(--accent-primary)",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              fontWeight: 600,
            }}
          >
            <span>View directory</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Card 2: Total Products */}
        <div
          className="glass-panel"
          style={{
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Catalog Products
            </span>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(139, 92, 246, 0.15)",
                color: "#a78bfa",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Package size={20} />
            </div>
          </div>
          <div style={{ fontSize: "1.85rem", fontWeight: 700 }}>
            {loading ? "..." : metrics?.totalProducts ?? 0}
          </div>
          <Link
            to="/products"
            style={{
              fontSize: "0.8rem",
              color: "#a78bfa",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              fontWeight: 600,
            }}
          >
            <span>Manage inventory</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Card 3: Low Stock Alerts */}
        <div
          className="glass-panel"
          style={{
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            border: (metrics?.lowStockCount || 0) > 0 ? "1px solid rgba(245, 158, 11, 0.3)" : undefined,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Low Stock Alert
            </span>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(245, 158, 11, 0.15)",
                color: "#fbbf24",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ fontSize: "1.85rem", fontWeight: 700, color: (metrics?.lowStockCount || 0) > 0 ? "#fbbf24" : "var(--text-primary)" }}>
            {loading ? "..." : metrics?.lowStockCount ?? 0}
          </div>
          <Link
            to="/products"
            style={{
              fontSize: "0.8rem",
              color: "#fbbf24",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem",
              fontWeight: 600,
            }}
          >
            <span>Reorder items</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Card 4: Total Challans */}
        <div
          className="glass-panel"
          style={{
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Sales Challans
            </span>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(16, 185, 129, 0.15)",
                color: "#34d399",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FileText size={20} />
            </div>
          </div>
          <div style={{ fontSize: "1.85rem", fontWeight: 700 }}>
            {loading ? "..." : metrics?.totalChallans ?? 0}
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
            <span style={{ color: "var(--success)" }}>{metrics?.confirmedChallans || 0} Confirmed</span> •{" "}
            <span style={{ color: "var(--warning)" }}>{metrics?.draftChallans || 0} Draft</span>
          </div>
        </div>

        {/* Card 5: Dispatched Value */}
        <div
          className="glass-panel"
          style={{
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            background: "linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(17, 24, 39, 0.75) 100%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Dispatched Revenue
            </span>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(16, 185, 129, 0.2)",
                color: "#10b981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IndianRupee size={20} />
            </div>
          </div>
          <div style={{ fontSize: "1.85rem", fontWeight: 700, color: "#34d399" }}>
            {loading ? "..." : `₹${Number(metrics?.totalDispatchedValue || 0).toLocaleString()}`}
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.25rem" }}>
            <TrendingUp size={13} color="#10b981" />
            <span>Fulfilled Sales</span>
          </div>
        </div>
      </div>

      {/* Quick Actions & Live Activity Feed */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {/* Quick Actions */}
        <div className="glass-panel" style={{ padding: "1.75rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.25rem" }}>
            Quick Operations
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <Link
              to="/customers"
              style={{
                padding: "1rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                textDecoration: "none",
                color: "var(--text-primary)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ color: "var(--accent-primary)" }}>
                <PlusCircle size={20} />
              </div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>New Customer</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Add client or lead</div>
            </Link>

            <Link
              to="/products"
              style={{
                padding: "1rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                textDecoration: "none",
                color: "var(--text-primary)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ color: "#a78bfa" }}>
                <Package size={20} />
              </div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Add Product</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Catalog & SKU setup</div>
            </Link>

            <Link
              to="/stock-movements"
              style={{
                padding: "1rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                textDecoration: "none",
                color: "var(--text-primary)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ color: "#fbbf24" }}>
                <ArrowDownLeft size={20} />
              </div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Record Movement</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Stock IN / OUT / Adjust</div>
            </Link>

            <Link
              to="/challans"
              style={{
                padding: "1rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                textDecoration: "none",
                color: "var(--text-primary)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ color: "#34d399" }}>
                <ArrowUpRight size={20} />
              </div>
              <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Create Challan</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Sales delivery note</div>
            </Link>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="glass-panel" style={{ padding: "1.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>
              Recent ERP Activity
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              <Clock size={13} />
              <span>Real-time</span>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Loading activities...
            </div>
          ) : activities.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
              No recent activity recorded yet.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {activities.map((act) => (
                <div
                  key={act.id}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    padding: "0.75rem",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid var(--border-color)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)" }}>
                      {act.title}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                      {act.subtitle}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {act.status && (
                      <span
                        className="badge"
                        style={{
                          backgroundColor:
                            act.badgeColor === "success"
                              ? "var(--success-bg)"
                              : act.badgeColor === "danger"
                              ? "var(--danger-bg)"
                              : "var(--warning-bg)",
                          color:
                            act.badgeColor === "success"
                              ? "var(--success)"
                              : act.badgeColor === "danger"
                              ? "var(--danger)"
                              : "var(--warning)",
                        }}
                      >
                        {act.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

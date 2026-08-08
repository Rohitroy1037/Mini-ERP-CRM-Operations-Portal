import React, { useState, useEffect, useCallback } from "react";
import { getCustomers, deleteCustomer } from "../../api/customer.api";
import { Customer, Pagination } from "../../types";
import { CustomerFormModal } from "./CustomerFormModal";
import { CustomerDetailModal } from "./CustomerDetailModal";
import { useAuth } from "../../context/AuthContext";
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Phone,
  Mail,
  Building,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from "lucide-react";

export const CustomerListPage: React.FC = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const fetchCustomerList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCustomers({
        search: search.trim() || undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        page: pagination.page,
        limit: pagination.limit,
      });
      setCustomers(data.customers);
      setPagination(data.pagination);
    } catch (err) {
      console.error("Failed to load customers:", err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchCustomerList();
  }, [fetchCustomerList]);

  const handleDelete = async (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete customer '${customer.name}'?`)) {
      try {
        await deleteCustomer(customer.id);
        fetchCustomerList();
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to delete customer");
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <span className="badge" style={{ backgroundColor: "var(--success-bg)", color: "var(--success)" }}>ACTIVE</span>;
      case "LEAD":
        return <span className="badge" style={{ backgroundColor: "var(--warning-bg)", color: "var(--warning)" }}>LEAD</span>;
      case "INACTIVE":
        return <span className="badge" style={{ backgroundColor: "rgba(148, 163, 184, 0.15)", color: "#94a3b8" }}>INACTIVE</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.65rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Customer Directory
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.2rem" }}>
            Manage client profiles, contact information, and CRM leads ({pagination.total} total)
          </p>
        </div>

        <button
          onClick={() => {
            setCustomerToEdit(null);
            setIsFormOpen(true);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1.4rem",
            borderRadius: "var(--radius-md)",
            background: "var(--accent-gradient)",
            border: "none",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: "0.925rem",
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(59, 130, 246, 0.35)",
            transition: "all 0.2s ease",
          }}
        >
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div
        className="glass-panel"
        style={{
          padding: "1rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ position: "relative", minWidth: "280px", flex: 1, maxWidth: "420px" }}>
          <Search
            size={18}
            style={{
              position: "absolute",
              left: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            placeholder="Search by name, company, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            style={{ paddingLeft: "2.75rem" }}
          />
        </div>

        {/* Status Filter Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--text-muted)", fontSize: "0.85rem", marginRight: "0.25rem" }}>
            <Filter size={15} />
            <span>Status:</span>
          </div>
          {["ALL", "ACTIVE", "LEAD", "INACTIVE"].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              style={{
                padding: "0.4rem 0.85rem",
                borderRadius: "var(--radius-full)",
                fontSize: "0.78rem",
                fontWeight: 600,
                cursor: "pointer",
                border: statusFilter === st ? "1px solid var(--accent-primary)" : "1px solid var(--border-color)",
                backgroundColor: statusFilter === st ? "rgba(59, 130, 246, 0.2)" : "var(--bg-input)",
                color: statusFilter === st ? "var(--text-white)" : "var(--text-secondary)",
                transition: "all 0.15s ease",
              }}
            >
              {st}
            </button>
          ))}

          <button
            onClick={fetchCustomerList}
            title="Reload list"
            style={{
              padding: "0.45rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
              cursor: "pointer",
              marginLeft: "0.5rem",
            }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Customer Data Table */}
      <div className="glass-panel" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.02)", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <th style={{ padding: "1rem 1.25rem" }}>Customer</th>
                <th style={{ padding: "1rem 1.25rem" }}>Contact Details</th>
                <th style={{ padding: "1rem 1.25rem" }}>Location</th>
                <th style={{ padding: "1rem 1.25rem" }}>Status</th>
                <th style={{ padding: "1rem 1.25rem" }}>Assigned By</th>
                <th style={{ padding: "1rem 1.25rem", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3.5rem", textAlign: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", color: "var(--text-muted)" }}>
                      <Users size={36} />
                      <div style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                        No customers found
                      </div>
                      <div style={{ fontSize: "0.85rem" }}>
                        Try adjusting your search query or add a new customer above.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr
                    key={c.id}
                    style={{
                      borderBottom: "1px solid var(--border-color)",
                      transition: "background-color 0.15s ease",
                    }}
                  >
                    {/* Customer Name & Company */}
                    <td style={{ padding: "1rem 1.25rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "10px",
                            background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
                            border: "1px solid var(--border-color)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--accent-primary)",
                            fontWeight: 700,
                            fontSize: "0.95rem",
                          }}
                        >
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                            {c.name}
                          </div>
                          {c.company && (
                            <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--text-muted)", fontSize: "0.78rem" }}>
                              <Building size={12} />
                              <span>{c.company}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Contact Details */}
                    <td style={{ padding: "1rem 1.25rem" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--text-primary)", fontSize: "0.85rem" }}>
                          <Phone size={13} color="var(--accent-primary)" />
                          <span>{c.phone}</span>
                        </div>
                        {c.email && (
                          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--text-secondary)", fontSize: "0.8rem" }}>
                            <Mail size={13} color="var(--text-muted)" />
                            <span>{c.email}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Location */}
                    <td style={{ padding: "1rem 1.25rem" }}>
                      <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                        {[c.city, c.state].filter(Boolean).join(", ") || "—"}
                      </div>
                    </td>

                    {/* Status */}
                    <td style={{ padding: "1rem 1.25rem" }}>
                      {getStatusBadge(c.status)}
                    </td>

                    {/* Assigned By */}
                    <td style={{ padding: "1rem 1.25rem" }}>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        {c.createdBy?.name || "Admin"}
                      </div>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: "1rem 1.25rem", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                        <button
                          onClick={() => {
                            setSelectedCustomer(c);
                            setIsDetailOpen(true);
                          }}
                          title="View Profile"
                          style={{
                            padding: "0.4rem",
                            borderRadius: "var(--radius-sm)",
                            backgroundColor: "var(--bg-input)",
                            border: "1px solid var(--border-color)",
                            color: "var(--text-secondary)",
                            cursor: "pointer",
                          }}
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          onClick={() => {
                            setCustomerToEdit(c);
                            setIsFormOpen(true);
                          }}
                          title="Edit Customer"
                          style={{
                            padding: "0.4rem",
                            borderRadius: "var(--radius-sm)",
                            backgroundColor: "var(--bg-input)",
                            border: "1px solid var(--border-color)",
                            color: "#60a5fa",
                            cursor: "pointer",
                          }}
                        >
                          <Edit2 size={15} />
                        </button>

                        {user?.role === "ADMIN" && (
                          <button
                            onClick={() => handleDelete(c)}
                            title="Delete Customer"
                            style={{
                              padding: "0.4rem",
                              borderRadius: "var(--radius-sm)",
                              backgroundColor: "rgba(239, 68, 68, 0.1)",
                              border: "1px solid rgba(239, 68, 68, 0.2)",
                              color: "var(--danger)",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div
          style={{
            padding: "1rem 1.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid var(--border-color)",
            fontSize: "0.85rem",
            color: "var(--text-secondary)",
          }}
        >
          <div>
            Showing Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages || 1}</strong> ({pagination.total} total items)
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.25rem",
                padding: "0.45rem 0.85rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                color: pagination.page <= 1 ? "var(--text-muted)" : "var(--text-primary)",
                cursor: pagination.page <= 1 ? "not-allowed" : "pointer",
              }}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.25rem",
                padding: "0.45rem 0.85rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                color: pagination.page >= pagination.totalPages ? "var(--text-muted)" : "var(--text-primary)",
                cursor: pagination.page >= pagination.totalPages ? "not-allowed" : "pointer",
              }}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <CustomerFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchCustomerList}
        customerToEdit={customerToEdit}
      />

      {/* Detail Modal */}
      <CustomerDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        customer={selectedCustomer}
        onEdit={(cust) => {
          setCustomerToEdit(cust);
          setIsFormOpen(true);
        }}
      />
    </div>
  );
};

import React, { useState, useEffect, useCallback } from "react";
import { getChallans, confirmChallan, deleteChallan } from "../../api/challan.api";
import { Challan, ChallanStatus, Pagination } from "../../types";
import { useAuth } from "../../context/AuthContext";
import {
  FileText,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { ChallanFormModal } from "./ChallanFormModal";
import { ChallanDetailModal } from "./ChallanDetailModal";

export const ChallanListPage: React.FC = () => {
  const { user } = useAuth();
  const canCreate = user?.role === "ADMIN" || user?.role === "SALES";
  const canDelete = user?.role === "ADMIN";
  const canConfirm =
    user?.role === "ADMIN" || user?.role === "SALES" || user?.role === "WAREHOUSE";

  const [challans, setChallans] = useState<Challan[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ChallanStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editChallan, setEditChallan] = useState<Challan | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedChallanId, setSelectedChallanId] = useState<string | null>(null);

  const fetchChallans = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getChallans({
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        page: pagination.page,
        limit: pagination.limit,
      });
      setChallans(data.challans);
      setPagination((prev) => ({
        ...prev,
        total: data.pagination.total,
        totalPages: data.pagination.totalPages,
      }));
    } catch (err) {
      console.error("Failed to load challans", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchChallans();
  }, [fetchChallans]);

  const handleConfirm = async (challan: Challan) => {
    if (!window.confirm(`Confirm challan ${challan.challanNumber}? This will deduct stock.`))
      return;
    try {
      await confirmChallan(challan.id);
      fetchChallans();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to confirm challan.");
    }
  };

  const handleDelete = async (challan: Challan) => {
    if (!window.confirm(`Delete challan ${challan.challanNumber}?`)) return;
    try {
      await deleteChallan(challan.id);
      fetchChallans();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete challan.");
    }
  };

  const getStatusBadge = (status: ChallanStatus) => {
    const style: React.CSSProperties = {
      backgroundColor:
        status === "DRAFT" ? "rgba(234, 179, 8, 0.15)" : "rgba(34, 197, 94, 0.15)",
      color: status === "DRAFT" ? "#eab308" : "#22c55e",
      padding: "0.15rem 0.45rem",
      borderRadius: "var(--radius-sm)",
      fontWeight: 600,
      fontSize: "0.78rem",
    };
    return <span style={style}>{status}</span>;
  };

  // Filter challans by search in the client
  const filteredChallans = challans.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.challanNumber.toLowerCase().includes(q) ||
      (c.customer?.name ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.65rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Sales Challans
          </h1>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.9rem",
              marginTop: "0.2rem",
            }}
          >
            Manage delivery challans and order dispatches ({pagination.total} total)
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => {
              setEditChallan(null);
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
            }}
          >
            <Plus size={18} />
            <span>New Challan</span>
          </button>
        )}
      </div>

      {/* Search & Filter Bar */}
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
        <div style={{ position: "relative", minWidth: "260px", flex: 1, maxWidth: "360px" }}>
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
            placeholder="Search challan no. or customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "2.75rem" }}
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          {/* Status Filter */}
          {(["ALL", "DRAFT", "CONFIRMED"] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatusFilter(s);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              style={{
                padding: "0.4rem 0.85rem",
                borderRadius: "var(--radius-full)",
                backgroundColor: statusFilter === s ? "rgba(59,130,246,0.2)" : "var(--bg-input)",
                border:
                  statusFilter === s
                    ? "1px solid rgba(59,130,246,0.5)"
                    : "1px solid var(--border-color)",
                color: statusFilter === s ? "#ffffff" : "var(--text-secondary)",
                cursor: "pointer",
                fontWeight: statusFilter === s ? 600 : 400,
                fontSize: "0.82rem",
                transition: "all 0.15s ease",
              }}
            >
              {s}
            </button>
          ))}

          <button
            onClick={fetchChallans}
            title="Refresh"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "36px",
              height: "36px",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
              cursor: "pointer",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div
        className="glass-panel"
        style={{ padding: "0", overflow: "hidden" }}
      >
        {loading ? (
          <div
            style={{
              padding: "3rem",
              textAlign: "center",
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
          >
            <RefreshCw size={18} className="spin" />
            Loading challans…
          </div>
        ) : filteredChallans.length === 0 ? (
          <div
            style={{
              padding: "3rem",
              textAlign: "center",
              color: "var(--text-muted)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <FileText size={32} style={{ opacity: 0.5 }} />
            <span>No challans found</span>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid var(--border-color)",
                    fontSize: "0.78rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "var(--text-muted)",
                  }}
                >
                  <th style={{ textAlign: "left", padding: "0.85rem 1.25rem", fontWeight: 600 }}>
                    Challan No.
                  </th>
                  <th style={{ textAlign: "left", padding: "0.85rem 0.75rem", fontWeight: 600 }}>
                    Customer
                  </th>
                  <th style={{ textAlign: "right", padding: "0.85rem 0.75rem", fontWeight: 600 }}>
                    Total
                  </th>
                  <th style={{ textAlign: "center", padding: "0.85rem 0.75rem", fontWeight: 600 }}>
                    Status
                  </th>
                  <th style={{ textAlign: "left", padding: "0.85rem 0.75rem", fontWeight: 600 }}>
                    Date
                  </th>
                  <th style={{ textAlign: "right", padding: "0.85rem 1.25rem", fontWeight: 600 }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredChallans.map((c) => (
                  <tr
                    key={c.id}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.03)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    <td
                      style={{
                        padding: "0.85rem 1.25rem",
                        fontWeight: 600,
                        fontSize: "0.9rem",
                      }}
                    >
                      {c.challanNumber}
                    </td>
                    <td
                      style={{
                        padding: "0.85rem 0.75rem",
                        color: "var(--text-secondary)",
                        fontSize: "0.88rem",
                      }}
                    >
                      {c.customer?.name ?? "—"}
                    </td>
                    <td
                      style={{
                        padding: "0.85rem 0.75rem",
                        textAlign: "right",
                        fontWeight: 600,
                        fontSize: "0.9rem",
                      }}
                    >
                      ₹{c.totalAmount.toFixed(2)}
                    </td>
                    <td style={{ padding: "0.85rem 0.75rem", textAlign: "center" }}>
                      {getStatusBadge(c.status)}
                    </td>
                    <td
                      style={{
                        padding: "0.85rem 0.75rem",
                        color: "var(--text-secondary)",
                        fontSize: "0.82rem",
                      }}
                    >
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td
                      style={{
                        padding: "0.85rem 1.25rem",
                        textAlign: "right",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "0.35rem",
                          justifyContent: "flex-end",
                        }}
                      >
                        {/* View */}
                        <button
                          onClick={() => {
                            setSelectedChallanId(c.id);
                            setIsDetailOpen(true);
                          }}
                          title="View Details"
                          style={{
                            background: "rgba(59,130,246,0.1)",
                            border: "none",
                            borderRadius: "var(--radius-sm)",
                            padding: "0.4rem",
                            cursor: "pointer",
                            color: "#60a5fa",
                          }}
                        >
                          <Eye size={16} />
                        </button>

                        {/* Edit – only for DRAFT */}
                        {c.status === "DRAFT" && canCreate && (
                          <button
                            onClick={() => {
                              setEditChallan(c);
                              setIsFormOpen(true);
                            }}
                            title="Edit"
                            style={{
                              background: "rgba(168,85,247,0.1)",
                              border: "none",
                              borderRadius: "var(--radius-sm)",
                              padding: "0.4rem",
                              cursor: "pointer",
                              color: "#a855f7",
                            }}
                          >
                            <Edit2 size={16} />
                          </button>
                        )}

                        {/* Confirm – only for DRAFT */}
                        {c.status === "DRAFT" && canConfirm && (
                          <button
                            onClick={() => handleConfirm(c)}
                            title="Confirm & Deduct Stock"
                            style={{
                              background: "rgba(34,197,94,0.1)",
                              border: "none",
                              borderRadius: "var(--radius-sm)",
                              padding: "0.4rem",
                              cursor: "pointer",
                              color: "#22c55e",
                            }}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        {/* Delete – only for DRAFT, ADMIN only */}
                        {c.status === "DRAFT" && canDelete && (
                          <button
                            onClick={() => handleDelete(c)}
                            title="Delete"
                            style={{
                              background: "rgba(239,68,68,0.1)",
                              border: "none",
                              borderRadius: "var(--radius-sm)",
                              padding: "0.4rem",
                              cursor: "pointer",
                              color: "#ef4444",
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.85rem 1.25rem",
            borderTop: "1px solid var(--border-color)",
            fontSize: "0.85rem",
            color: "var(--text-secondary)",
          }}
        >
          <div>
            Page <strong>{pagination.page}</strong> of{" "}
            <strong>{pagination.totalPages || 1}</strong> ({pagination.total} total)
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.2rem",
                padding: "0.45rem 0.85rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                cursor: pagination.page <= 1 ? "not-allowed" : "pointer",
                color: pagination.page <= 1 ? "var(--text-muted)" : "var(--text-primary)",
              }}
            >
              <ChevronLeft size={16} />
              Prev
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.2rem",
                padding: "0.45rem 0.85rem",
                borderRadius: "var(--radius-md)",
                backgroundColor: "var(--bg-input)",
                border: "1px solid var(--border-color)",
                cursor:
                  pagination.page >= pagination.totalPages ? "not-allowed" : "pointer",
                color:
                  pagination.page >= pagination.totalPages
                    ? "var(--text-muted)"
                    : "var(--text-primary)",
              }}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ChallanFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchChallans}
        challanToEdit={editChallan}
      />
      <ChallanDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        challanId={selectedChallanId}
        onConfirmSuccess={fetchChallans}
      />
    </div>
  );
};

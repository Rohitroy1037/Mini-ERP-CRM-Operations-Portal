import React, { useState, useEffect, useCallback } from "react";
import { getStockMovements } from "../../api/stockMovement.api";
import { StockMovement, StockMovementType, Pagination } from "../../types";
import { useAuth } from "../../context/AuthContext";
import {
  Package,
  MoveHorizontal,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";
import { StockMovementFormModal } from "./StockMovementFormModal";
import { StockMovementDetailModal } from "./StockMovementDetailModal";
import { ProductStockHistoryModal } from "./ProductStockHistoryModal";

export const StockMovementListPage: React.FC = () => {
  const { user } = useAuth();
  const canCreate = user?.role === "ADMIN" || user?.role === "WAREHOUSE";

  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<StockMovementType | "ALL">("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editMovement, setEditMovement] = useState<StockMovement | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<StockMovement | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyProductId, setHistoryProductId] = useState<string>("");

  const fetchMovements = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStockMovements({
        type: typeFilter !== "ALL" ? typeFilter : undefined,
        startDate: dateFrom || undefined,
        endDate: dateTo || undefined,
        page: pagination.page,
        limit: pagination.limit,
      });
      setMovements(data.movements);
      setPagination(data.pagination);
    } catch (err) {
      console.error("Failed to load stock movements", err);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, dateFrom, dateTo, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchMovements();
  }, [fetchMovements]);

  const handleDelete = async (movement: StockMovement) => {
    if (!window.confirm(`Delete movement ${movement.id}?`)) return;
    // Backend currently does not expose delete endpoint for movements; placeholder for future.
    alert("Delete endpoint not implemented yet.");
  };

  const getTypeBadge = (type: StockMovementType) => {
    const style = {
      backgroundColor: type === "IN" ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)",
      color: type === "IN" ? "#22c55e" : "#ef4444",
    };
    return (
      <span className="badge" style={style}>
        {type}
      </span>
    );
  };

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
            Stock Movements
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.2rem" }}>
            Record inbound/outbound inventory activity for products ({pagination.total} entries)
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => {
              setEditMovement(null);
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
            <span>Add Movement</span>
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
            placeholder="Search product name / SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "2.75rem" }}
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          {/* Type Filter */}
          <button
            onClick={() => setTypeFilter(typeFilter === "ALL" ? "IN" : typeFilter === "IN" ? "OUT" : "ALL")}
            style={{
              padding: "0.4rem 0.85rem",
              borderRadius: "var(--radius-full)",
              backgroundColor: typeFilter === "ALL" ? "var(--bg-input)" : "rgba(59,130,246,0.2)",
              border: "1px solid var(--border-color)",
              color: typeFilter === "ALL" ? "var(--text-secondary)" : "#ffffff",
              cursor: "pointer",
            }}
          >
            {typeFilter}
          </button>

          {/* Date Range Filters */}
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{ padding: "0.4rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}
          />
          <span>–</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{ padding: "0.4rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}
          />

          <button
            onClick={fetchMovements}
            title="Refresh"
            style={{
              padding: "0.45rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
              cursor: "pointer",
            }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Movements Table */}
      <div className="glass-panel" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ backgroundColor: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <th style={{ padding: "1rem 1.25rem" }}>Product</th>
                <th style={{ padding: "1rem 1.25rem" }}>Type</th>
                <th style={{ padding: "1rem 1.25rem" }}>Quantity</th>
                <th style={{ padding: "1rem 1.25rem" }}>Reason / Ref.</th>
                <th style={{ padding: "1rem 1.25rem" }}>Date</th>
                <th style={{ padding: "1rem 1.25rem", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
                    Loading stock movements…
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", color: "var(--text-muted)" }}>
                      <MoveHorizontal size={36} />
                      <div>No movements found</div>
                    </div>
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <td style={{ padding: "1rem 1.25rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <Package size={18} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{m.product?.name || "—"}</div>
                          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{m.product?.sku || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "1rem 1.25rem" }}>{getTypeBadge(m.type)}</td>
                    <td style={{ padding: "1rem 1.25rem" }}>{m.quantity}</td>
                    <td style={{ padding: "1rem 1.25rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      {m.reason || "-"}<br />{m.reference || "-"}
                    </td>
                    <td style={{ padding: "1rem 1.25rem" }}>{new Date(m.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: "1rem 1.25rem", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "0.35rem", alignItems: "center" }}>
                        <button
                          onClick={() => {
                            setSelectedMovement(m);
                            setIsDetailOpen(true);
                          }}
                          title="View Details"
                          style={{
                            padding: "0.35rem",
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
                            setHistoryProductId(m.productId);
                            setIsHistoryOpen(true);
                          }}
                          title="View Stock History"
                          style={{
                            padding: "0.35rem",
                            borderRadius: "var(--radius-sm)",
                            backgroundColor: "var(--bg-input)",
                            border: "1px solid var(--border-color)",
                            color: "#60a5fa",
                            cursor: "pointer",
                          }}
                        >
                          <Package size={15} />
                        </button>
                        {canCreate && (
                          <button
                            onClick={() => {
                              setEditMovement(m);
                              setIsFormOpen(true);
                            }}
                            title="Edit Movement"
                            style={{
                              padding: "0.35rem",
                              borderRadius: "var(--radius-sm)",
                              backgroundColor: "var(--bg-input)",
                              border: "1px solid var(--border-color)",
                              color: "#34d399",
                              cursor: "pointer",
                            }}
                          >
                            <Edit2 size={15} />
                          </button>
                        )}
                        {user?.role === "ADMIN" && (
                          <button
                            onClick={() => handleDelete(m)}
                            title="Delete Movement"
                            style={{
                              padding: "0.35rem",
                              borderRadius: "var(--radius-sm)",
                              backgroundColor: "rgba(239,68,68,0.1)",
                              border: "1px solid rgba(239,68,68,0.2)",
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
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid var(--border-color)",
            fontSize: "0.85rem",
            color: "var(--text-secondary)",
          }}
        >
          <div>
            Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages || 1}</strong> ({pagination.total} total)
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
                cursor: pagination.page >= pagination.totalPages ? "not-allowed" : "pointer",
                color: pagination.page >= pagination.totalPages ? "var(--text-muted)" : "var(--text-primary)",
              }}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <StockMovementFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchMovements}
        movementToEdit={editMovement}
      />
      <StockMovementDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        movement={selectedMovement}
      />
      <ProductStockHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        productId={historyProductId}
      />
    </div>
  );
};

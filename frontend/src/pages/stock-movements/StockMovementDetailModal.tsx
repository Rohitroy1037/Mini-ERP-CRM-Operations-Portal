import React from "react";
import { StockMovement } from "../../types";
import { X, Calendar } from "lucide-react";

interface StockMovementDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  movement: StockMovement | null;
}

export const StockMovementDetailModal: React.FC<StockMovementDetailModalProps> = ({
  isOpen,
  onClose,
  movement,
}) => {
  if (!isOpen || !movement) return null;

  const typeBadgeStyle = {
    backgroundColor: movement.type === "IN" ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)",
    color: movement.type === "IN" ? "#22c55e" : "#ef4444",
    padding: "0.15rem 0.45rem",
    borderRadius: "var(--radius-sm)",
    fontWeight: 600,
    fontSize: "0.78rem",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: "1rem",
      }}
    >
      <div
        className="glass-panel animate-fade-in"
        style={{
          width: "100%",
          maxWidth: "540px",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>
            Stock Movement Details
          </h2>
          <button
            onClick={onClose}
            style={{ background: "transparent", border: "none", color: "var(--text-muted)" }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <div>
            <strong>Product:</strong> {movement.product?.name || "—"} ({movement.product?.sku || "—"})
          </div>
          <div>
            <strong>Type:</strong> <span style={typeBadgeStyle}>{movement.type}</span>
          </div>
          <div>
            <strong>Quantity:</strong> {movement.quantity}
          </div>
          {movement.reason && (
            <div>
              <strong>Reason:</strong> {movement.reason}
            </div>
          )}
          {movement.reference && (
            <div>
              <strong>Reference:</strong> {movement.reference}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Calendar size={14} />
            <span>{new Date(movement.createdAt).toLocaleString()}</span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
          <button
            onClick={onClose}
            style={{
              padding: "0.6rem 1.2rem",
              borderRadius: "var(--radius-md)",
              background: "transparent",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

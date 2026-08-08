import React from "react";
import { Product } from "../../types";
import { X, AlertTriangle, Layers, Calendar } from "lucide-react";

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onEdit: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  isOpen,
  onClose,
  product,
  onEdit,
}) => {
  if (!isOpen || !product) return null;

  const isLowStock = product.stock <= product.minStockThreshold;
  const sellingPrice = Number(product.price);
  const costPrice = product.costPrice ? Number(product.costPrice) : 0;
  const profitPerUnit = costPrice > 0 ? sellingPrice - costPrice : 0;
  const marginPercent = costPrice > 0 ? ((profitPerUnit / sellingPrice) * 100).toFixed(1) : null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return { bg: "var(--success-bg)", color: "var(--success)", label: "ACTIVE" };
      case "INACTIVE":
        return { bg: "rgba(148, 163, 184, 0.15)", color: "#94a3b8", label: "INACTIVE" };
      case "DISCONTINUED":
        return { bg: "var(--danger-bg)", color: "var(--danger)", label: "DISCONTINUED" };
      default:
        return { bg: "var(--info-bg)", color: "var(--info)", label: status };
    }
  };

  const badge = getStatusBadge(product.status);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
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
          maxWidth: "580px",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "0.35rem" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 700 }}>{product.name}</h2>
              <span className="badge" style={{ backgroundColor: badge.bg, color: badge.color }}>
                {badge.label}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--accent-primary)", fontWeight: 600 }}>
                {product.sku}
              </span>
              <span>•</span>
              <span>{product.category || "General"}</span>
              <span>•</span>
              <span>Unit: {product.unit}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              padding: "0.4rem",
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Pricing Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1rem",
            marginBottom: "1.25rem",
          }}
        >
          <div
            style={{
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
            }}
          >
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: "0.25rem" }}>
              Selling Price
            </div>
            <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--success)" }}>
              ₹{sellingPrice.toLocaleString()}
            </div>
            {marginPercent && (
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                Margin: <strong style={{ color: "#34d399" }}>{marginPercent}%</strong> (₹{profitPerUnit.toLocaleString()} / {product.unit})
              </div>
            )}
          </div>

          <div
            style={{
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
            }}
          >
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", marginBottom: "0.25rem" }}>
              Cost Price (Procurement)
            </div>
            <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {costPrice > 0 ? `₹${costPrice.toLocaleString()}` : "Not recorded"}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
              Inventory Valuation Basis
            </div>
          </div>
        </div>

        {/* Stock Level Card */}
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "var(--radius-md)",
            backgroundColor: isLowStock ? "rgba(245, 158, 11, 0.08)" : "var(--bg-input)",
            border: isLowStock ? "1px solid rgba(245, 158, 11, 0.3)" : "1px solid var(--border-color)",
            marginBottom: "1.25rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Layers size={18} color={isLowStock ? "#fbbf24" : "var(--accent-primary)"} />
              <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Available Warehouse Stock</span>
            </div>

            {isLowStock && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#fbbf24", fontSize: "0.78rem", fontWeight: 600 }}>
                <AlertTriangle size={14} />
                <span>Low Stock Warning (Threshold: {product.minStockThreshold})</span>
              </div>
            )}
          </div>

          <div style={{ fontSize: "1.85rem", fontWeight: 800, color: isLowStock ? "#fbbf24" : "var(--text-primary)" }}>
            {product.stock} <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--text-muted)" }}>{product.unit} available</span>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div
            style={{
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "rgba(255, 255, 255, 0.02)",
              border: "1px solid var(--border-color)",
              marginBottom: "1.25rem",
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
              lineHeight: 1.6,
            }}
          >
            {product.description}
          </div>
        )}

        {/* Timestamps */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.78rem",
            color: "var(--text-muted)",
            paddingBottom: "1.25rem",
            borderBottom: "1px solid var(--border-color)",
            marginBottom: "1.25rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <Calendar size={14} />
            <span>Added {new Date(product.createdAt).toLocaleDateString()}</span>
          </div>

          <div>
            Updated {new Date(product.updatedAt).toLocaleDateString()}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
          <button
            onClick={onClose}
            style={{
              padding: "0.65rem 1.25rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "transparent",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose();
              onEdit(product);
            }}
            style={{
              padding: "0.65rem 1.5rem",
              borderRadius: "var(--radius-md)",
              background: "var(--accent-gradient)",
              border: "none",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Edit Product
          </button>
        </div>
      </div>
    </div>
  );
};

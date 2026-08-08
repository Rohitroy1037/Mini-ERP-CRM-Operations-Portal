import React, { useState, useEffect } from "react";
import { getProducts } from "../../api/product.api";
import { recordStockMovement } from "../../api/stockMovement.api";
import { StockMovementInput, StockMovementType, Product } from "../../types";
import { X, AlertCircle } from "lucide-react";

interface StockMovementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  movementToEdit?: any | null; // will be StockMovement when editing, null for create
}

export const StockMovementFormModal: React.FC<StockMovementFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  movementToEdit,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<StockMovementInput>({
    productId: "",
    type: "IN",
    quantity: 0,
    reason: "",
    reference: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load products for selector
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts({ limit: 1000 }); // fetch all for demo
        setProducts(data.products);
      } catch (e) {
        console.error(e);
      }
    };
    fetchProducts();
  }, []);

  // Pre-fill form when editing
  useEffect(() => {
    if (movementToEdit) {
      setFormData({
        productId: movementToEdit.productId,
        type: movementToEdit.type as StockMovementType,
        quantity: movementToEdit.quantity,
        reason: movementToEdit.reason || "",
        reference: movementToEdit.reference || "",
      });
    } else {
      setFormData({
        productId: "",
        type: "IN",
        quantity: 0,
        reason: "",
        reference: "",
      });
    }
    setError(null);
  }, [movementToEdit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await recordStockMovement(formData);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to record movement");
    } finally {
      setLoading(false);
    }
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
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>
            {movementToEdit ? "Edit Stock Movement" : "Record Stock Movement"}
          </h2>
          <button
            onClick={onClose}
            style={{ background: "transparent", border: "none", color: "var(--text-muted)" }}
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "var(--danger-bg)",
              color: "#fca5a5",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              marginBottom: "1rem",
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Product selector */}
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
              Product *
            </label>
            <select
              required
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              style={{ width: "100%", padding: "0.5rem" }}
            >
              <option value="" disabled>
                -- Select Product --
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          {/* Type and Quantity */}
          <div style={{ display: "flex", gap: "1rem" }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
                Type *
              </label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as StockMovementType })}
                style={{ width: "100%", padding: "0.5rem" }}
              >
                <option value="IN">IN (Add Stock)</option>
                <option value="OUT">OUT (Remove Stock)</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
                Quantity *
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                style={{ width: "100%", padding: "0.5rem" }}
              />
            </div>
          </div>

          {/* Reason & Reference */}
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
              Reason (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Purchase Order, Damage, Return"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              style={{ width: "100%", padding: "0.5rem" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
              Reference (optional)
            </label>
            <input
              type="text"
              placeholder="Invoice #, PO #"
              value={formData.reference}
              onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
              style={{ width: "100%", padding: "0.5rem" }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "0.5rem" }}>
            <button
              type="button"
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
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "0.6rem 1.4rem",
                borderRadius: "var(--radius-md)",
                background: "var(--accent-gradient)",
                border: "none",
                color: "#fff",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Saving..." : movementToEdit ? "Update" : "Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

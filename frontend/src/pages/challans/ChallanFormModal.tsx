import React, { useState, useEffect } from "react";
import { getProducts } from "../../api/product.api";
import { getCustomers } from "../../api/customer.api";
import { createChallan, updateChallan } from "../../api/challan.api";
import { Challan, ChallanInput, ChallanItem, Product, Customer } from "../../types";
import { X, AlertCircle, Plus, Trash2 } from "lucide-react";

interface ChallanFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  challanToEdit?: Challan | null;
}

export const ChallanFormModal: React.FC<ChallanFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  challanToEdit,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ChallanItem[]>([
    { productId: "", quantity: 1, unitPrice: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load products & customers for selectors
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodData, custData] = await Promise.all([
          getProducts({ limit: 1000 }),
          getCustomers({ limit: 1000 }),
        ]);
        setProducts(prodData.products);
        setCustomers(custData.customers);
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
  }, []);

  // Pre-fill form when editing
  useEffect(() => {
    if (challanToEdit) {
      setCustomerId(challanToEdit.customerId);
      setNotes(challanToEdit.notes || "");
      setItems(
        challanToEdit.items.map((it) => ({
          productId: it.productId,
          quantity: it.quantity,
          unitPrice: it.unitPrice ?? 0,
        }))
      );
    } else {
      setCustomerId("");
      setNotes("");
      setItems([{ productId: "", quantity: 1, unitPrice: 0 }]);
    }
    setError(null);
  }, [challanToEdit]);

  if (!isOpen) return null;

  const addLineItem = () => {
    setItems((prev) => [...prev, { productId: "", quantity: 1, unitPrice: 0 }]);
  };

  const removeLineItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLineItem = (index: number, field: keyof ChallanItem, value: string | number) => {
    setItems((prev) =>
      prev.map((it, i) => (i === index ? { ...it, [field]: value } : it))
    );
  };

  const grandTotal = items.reduce(
    (sum, it) => sum + (it.unitPrice ?? 0) * it.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload: ChallanInput = { customerId, items, notes: notes || undefined };
      if (challanToEdit) {
        await updateChallan(challanToEdit.id, payload);
      } else {
        await createChallan(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save challan");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = { width: "100%", padding: "0.5rem" };
  const smallInputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.4rem 0.5rem",
    fontSize: "0.85rem",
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
          maxWidth: "680px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>
            {challanToEdit ? "Edit Sales Challan" : "Create Sales Challan"}
          </h2>
          <button
            onClick={onClose}
            style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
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
          {/* Customer selector */}
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
              Customer *
            </label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              style={inputStyle}
            >
              <option value="" disabled>
                -- Select Customer --
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.company ? `(${c.company})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}>
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes..."
              maxLength={500}
              rows={2}
              style={inputStyle}
            />
          </div>

          {/* Line Items */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <label style={{ fontWeight: 700, fontSize: "1rem" }}>Line Items *</label>
              <button
                type="button"
                onClick={addLineItem}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.35rem 0.7rem",
                  borderRadius: "var(--radius-md)",
                  background: "rgba(59, 130, 246, 0.2)",
                  border: "1px solid rgba(59, 130, 246, 0.4)",
                  color: "#93c5fd",
                  cursor: "pointer",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                <Plus size={14} /> Add Row
              </button>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem", fontWeight: 600 }}>Product</th>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem", fontWeight: 600, width: "90px" }}>Qty</th>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem", fontWeight: 600, width: "110px" }}>Unit Price</th>
                    <th style={{ textAlign: "right", padding: "0.4rem 0.5rem", fontWeight: 600, width: "100px" }}>Total</th>
                    <th style={{ width: "40px" }} />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "0.35rem 0.5rem" }}>
                        <select
                          required
                          value={item.productId}
                          onChange={(e) => updateLineItem(idx, "productId", e.target.value)}
                          style={smallInputStyle}
                        >
                          <option value="" disabled>
                            -- Product --
                          </option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.sku})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "0.35rem 0.5rem" }}>
                        <input
                          type="number"
                          min="1"
                          required
                          value={item.quantity}
                          onChange={(e) => updateLineItem(idx, "quantity", Number(e.target.value))}
                          style={smallInputStyle}
                        />
                      </td>
                      <td style={{ padding: "0.35rem 0.5rem" }}>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice ?? 0}
                          onChange={(e) => updateLineItem(idx, "unitPrice", Number(e.target.value))}
                          style={smallInputStyle}
                        />
                      </td>
                      <td style={{ padding: "0.35rem 0.5rem", textAlign: "right", fontWeight: 600 }}>
                        {((item.unitPrice ?? 0) * item.quantity).toFixed(2)}
                      </td>
                      <td style={{ padding: "0.35rem 0.25rem" }}>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeLineItem(idx)}
                            style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer" }}
                            title="Remove"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: "right", marginTop: "0.5rem", fontWeight: 700, fontSize: "1rem" }}>
              Grand Total: ₹{grandTotal.toFixed(2)}
            </div>
          </div>

          {/* Actions */}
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
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Saving..." : challanToEdit ? "Update Challan" : "Create Challan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

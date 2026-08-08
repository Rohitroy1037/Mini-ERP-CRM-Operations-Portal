import React, { useEffect, useState } from "react";
import { getChallanById, confirmChallan } from "../../api/challan.api";
import { Challan } from "../../types";
import { X, Calendar, CheckCircle } from "lucide-react";

interface ChallanDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  challanId: string | null;
  onConfirmSuccess?: () => void;
}

export const ChallanDetailModal: React.FC<ChallanDetailModalProps> = ({
  isOpen,
  onClose,
  challanId,
  onConfirmSuccess,
}) => {
  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!isOpen || !challanId) return;
    const fetchChallan = async () => {
      setLoading(true);
      try {
        const data = await getChallanById(challanId);
        setChallan(data);
      } catch (err) {
        console.error("Failed to load challan", err);
      } finally {
        setLoading(false);
      }
    };
    fetchChallan();
  }, [isOpen, challanId]);

  if (!isOpen || !challanId) return null;

  const handleConfirm = async () => {
    if (!challan) return;
    setConfirming(true);
    try {
      await confirmChallan(challan.id);
      const updated = await getChallanById(challan.id);
      setChallan(updated);
      onConfirmSuccess?.();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to confirm challan.");
    } finally {
      setConfirming(false);
    }
  };

  const statusBadgeStyle: React.CSSProperties = challan
    ? {
        backgroundColor:
          challan.status === "DRAFT" ? "rgba(234, 179, 8, 0.15)" : "rgba(34, 197, 94, 0.15)",
        color: challan.status === "DRAFT" ? "#eab308" : "#22c55e",
        padding: "0.15rem 0.55rem",
        borderRadius: "var(--radius-sm)",
        fontWeight: 600,
        fontSize: "0.78rem",
      }
    : {};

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
          maxWidth: "640px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>Challan Details</h2>
          <button
            onClick={onClose}
            style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
            Loading…
          </div>
        ) : challan ? (
          <div style={{ display: "grid", gap: "0.85rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <strong>Challan No:</strong> {challan.challanNumber}
              </div>
              <div>
                <strong>Status:</strong> <span style={statusBadgeStyle}>{challan.status}</span>
              </div>
              <div>
                <strong>Customer:</strong> {challan.customer?.name ?? "—"}
              </div>
              <div>
                <strong>Total Amount:</strong> ₹{challan.totalAmount.toFixed(2)}
              </div>
            </div>

            {challan.notes && (
              <div>
                <strong>Notes:</strong> {challan.notes}
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              <Calendar size={14} />
              <span>Created: {new Date(challan.createdAt).toLocaleString()}</span>
            </div>

            {/* Line Items Table */}
            <div style={{ marginTop: "0.5rem" }}>
              <strong style={{ fontSize: "1rem" }}>Line Items</strong>
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "0.5rem", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <th style={{ textAlign: "left", padding: "0.4rem 0.5rem" }}>Product ID</th>
                    <th style={{ textAlign: "right", padding: "0.4rem 0.5rem" }}>Qty</th>
                    <th style={{ textAlign: "right", padding: "0.4rem 0.5rem" }}>Unit Price</th>
                    <th style={{ textAlign: "right", padding: "0.4rem 0.5rem" }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {challan.items.map((it, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "0.4rem 0.5rem" }}>{it.productId.slice(0, 8)}…</td>
                      <td style={{ padding: "0.4rem 0.5rem", textAlign: "right" }}>{it.quantity}</td>
                      <td style={{ padding: "0.4rem 0.5rem", textAlign: "right" }}>
                        {it.unitPrice != null ? `₹${it.unitPrice.toFixed(2)}` : "—"}
                      </td>
                      <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", fontWeight: 600 }}>
                        ₹{((it.unitPrice ?? 0) * it.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ textAlign: "right", marginTop: "0.5rem", fontWeight: 700, fontSize: "1rem" }}>
                Grand Total: ₹{challan.totalAmount.toFixed(2)}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ color: "#fca5a5" }}>Failed to load challan.</div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1.25rem" }}>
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
          {challan && challan.status === "DRAFT" && (
            <button
              onClick={handleConfirm}
              disabled={confirming}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: "0.6rem 1.4rem",
                borderRadius: "var(--radius-md)",
                background: "linear-gradient(135deg, #22c55e, #16a34a)",
                border: "none",
                color: "#fff",
                fontWeight: 600,
                cursor: confirming ? "not-allowed" : "pointer",
              }}
            >
              <CheckCircle size={16} />
              {confirming ? "Confirming…" : "Confirm Challan"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { getProductStockHistory } from "../../api/stockMovement.api";
import { StockMovement } from "../../types";
import { X } from "lucide-react";

interface ProductStockHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
}

export const ProductStockHistoryModal: React.FC<ProductStockHistoryModalProps> = ({
  isOpen,
  onClose,
  productId,
}) => {
  const [history, setHistory] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await getProductStockHistory(productId);
        setHistory(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [isOpen, productId]);

  if (!isOpen) return null;

  const typeBadge = (type: "IN" | "OUT") => {
    const style = {
      backgroundColor: type === "IN" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
      color: type === "IN" ? "#22c55e" : "#ef4444",
      padding: "0.15rem 0.45rem",
      borderRadius: "var(--radius-sm)",
      fontWeight: 600,
      fontSize: "0.78rem",
    };
    return <span style={style}>{type}</span>;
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
          maxWidth: "720px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>
            Product Stock History
          </h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "var(--text-muted)" }}>
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>Loading...</div>
        ) : history.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>No stock movements found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ backgroundColor: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)" }}>
                <th style={{ padding: "0.75rem 1rem" }}>Date</th>
                <th style={{ padding: "0.75rem 1rem" }}>Type</th>
                <th style={{ padding: "0.75rem 1rem" }}>Qty</th>
                <th style={{ padding: "0.75rem 1rem" }}>Reason / Ref.</th>
              </tr>
            </thead>
            <tbody>
              {history.map((m) => (
                <tr key={m.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={{ padding: "0.5rem 1rem" }}>{new Date(m.createdAt).toLocaleString()}</td>
                  <td style={{ padding: "0.5rem 1rem" }}>{typeBadge(m.type as any)}</td>
                  <td style={{ padding: "0.5rem 1rem" }}>{m.quantity}</td>
                  <td style={{ padding: "0.5rem 1rem" }}>
                    {m.reason || "-"}<br />{m.reference || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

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

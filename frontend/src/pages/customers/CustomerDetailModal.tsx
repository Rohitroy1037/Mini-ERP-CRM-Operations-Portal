import React from "react";
import { Customer } from "../../types";
import { X, Building, Phone, Mail, MapPin, Hash, User, Calendar } from "lucide-react";

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onEdit: (customer: Customer) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  isOpen,
  onClose,
  customer,
  onEdit,
}) => {
  if (!isOpen || !customer) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return { bg: "var(--success-bg)", color: "var(--success)", label: "ACTIVE" };
      case "LEAD":
        return { bg: "var(--warning-bg)", color: "var(--warning)", label: "LEAD" };
      case "INACTIVE":
        return { bg: "rgba(148, 163, 184, 0.15)", color: "#94a3b8", label: "INACTIVE" };
      default:
        return { bg: "var(--info-bg)", color: "var(--info)", label: status };
    }
  };

  const badge = getStatusBadge(customer.status);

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
          maxWidth: "560px",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "0.25rem" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 700 }}>{customer.name}</h2>
              <span
                className="badge"
                style={{ backgroundColor: badge.bg, color: badge.color }}
              >
                {badge.label}
              </span>
            </div>
            {customer.company && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                <Building size={15} />
                <span>{customer.company}</span>
              </div>
            )}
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

        {/* Contact Information Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1rem",
            marginBottom: "1.5rem",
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
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", marginBottom: "0.35rem" }}>
              <Phone size={14} />
              <span>Phone</span>
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>
              {customer.phone}
            </div>
          </div>

          <div
            style={{
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", marginBottom: "0.35rem" }}>
              <Mail size={14} />
              <span>Email</span>
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>
              {customer.email || "Not provided"}
            </div>
          </div>
        </div>

        {/* Location & Tax Info */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.85rem",
            marginBottom: "1.5rem",
            padding: "1rem",
            borderRadius: "var(--radius-md)",
            backgroundColor: "rgba(255, 255, 255, 0.02)",
            border: "1px solid var(--border-color)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
            <MapPin size={18} style={{ color: "var(--accent-primary)", marginTop: "0.15rem" }} />
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase" }}>
                Address & City
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--text-primary)", marginTop: "0.15rem" }}>
                {[customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join(", ") || "No address on file"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border-color)" }}>
            <Hash size={18} style={{ color: "#fbbf24", marginTop: "0.15rem" }} />
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase" }}>
                GSTIN / Tax ID
              </div>
              <div style={{ fontSize: "0.9rem", fontFamily: "var(--font-mono)", color: "var(--text-primary)", marginTop: "0.15rem" }}>
                {customer.gstin || "Unregistered / Consumer"}
              </div>
            </div>
          </div>
        </div>

        {/* Audit Details */}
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
            <User size={14} />
            <span>Assigned Rep: <strong>{customer.createdBy?.name || "System Admin"}</strong></span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <Calendar size={14} />
            <span>Added {new Date(customer.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Footer Actions */}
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
              onEdit(customer);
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
            Edit Profile
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from "react";
import { getProducts, deleteProduct } from "../../api/product.api";
import { Product, Pagination } from "../../types";
import { ProductFormModal } from "./ProductFormModal";
import { ProductDetailModal } from "./ProductDetailModal";
import { useAuth } from "../../context/AuthContext";
import {
  Package,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Tag,
} from "lucide-react";

export const ProductListPage: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const fetchProductList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProducts({
        search: search.trim() || undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        lowStock: lowStockFilter ? true : undefined,
        page: pagination.page,
        limit: pagination.limit,
      });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      console.error("Failed to load products:", err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, lowStockFilter, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchProductList();
  }, [fetchProductList]);

  const handleDelete = async (product: Product) => {
    if (window.confirm(`Are you sure you want to delete product '${product.name}' (${product.sku})?`)) {
      try {
        await deleteProduct(product.id);
        fetchProductList();
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to delete product");
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <span className="badge" style={{ backgroundColor: "var(--success-bg)", color: "var(--success)" }}>ACTIVE</span>;
      case "INACTIVE":
        return <span className="badge" style={{ backgroundColor: "rgba(148, 163, 184, 0.15)", color: "#94a3b8" }}>INACTIVE</span>;
      case "DISCONTINUED":
        return <span className="badge" style={{ backgroundColor: "var(--danger-bg)", color: "var(--danger)" }}>DISCONTINUED</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const canManageProducts = user?.role === "ADMIN" || user?.role === "WAREHOUSE";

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
            Product Catalog & Inventory
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.2rem" }}>
            Manage SKU catalog, pricing models, and warehouse stock levels ({pagination.total} items)
          </p>
        </div>

        {canManageProducts && (
          <button
            onClick={() => {
              setProductToEdit(null);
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
            <span>Add Product</span>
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
        <div style={{ position: "relative", minWidth: "280px", flex: 1, maxWidth: "380px" }}>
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
            placeholder="Search by name, SKU, category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            style={{ paddingLeft: "2.75rem" }}
          />
        </div>

        {/* Filter Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          {/* Low Stock Toggle */}
          <button
            onClick={() => {
              setLowStockFilter(!lowStockFilter);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.4rem 0.85rem",
              borderRadius: "var(--radius-full)",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
              border: lowStockFilter ? "1px solid #f59e0b" : "1px solid var(--border-color)",
              backgroundColor: lowStockFilter ? "rgba(245, 158, 11, 0.2)" : "var(--bg-input)",
              color: lowStockFilter ? "#fbbf24" : "var(--text-secondary)",
              transition: "all 0.15s ease",
            }}
          >
            <AlertTriangle size={14} />
            <span>Low Stock Alert</span>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--text-muted)", fontSize: "0.85rem", marginLeft: "0.25rem" }}>
            <Filter size={15} />
            <span>Status:</span>
          </div>

          {["ALL", "ACTIVE", "INACTIVE", "DISCONTINUED"].map((st) => (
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
            onClick={fetchProductList}
            title="Reload list"
            style={{
              padding: "0.45rem",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--bg-input)",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
              cursor: "pointer",
              marginLeft: "0.25rem",
            }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Product Data Table */}
      <div className="glass-panel" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.02)", borderBottom: "1px solid var(--border-color)", color: "var(--text-muted)", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <th style={{ padding: "1rem 1.25rem" }}>Product & SKU</th>
                <th style={{ padding: "1rem 1.25rem" }}>Category</th>
                <th style={{ padding: "1rem 1.25rem" }}>Selling Price</th>
                <th style={{ padding: "1rem 1.25rem" }}>Stock Level</th>
                <th style={{ padding: "1rem 1.25rem" }}>Status</th>
                <th style={{ padding: "1rem 1.25rem", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "3.5rem", textAlign: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", color: "var(--text-muted)" }}>
                      <Package size={36} />
                      <div style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-secondary)" }}>
                        No products found
                      </div>
                      <div style={{ fontSize: "0.85rem" }}>
                        Try adjusting your search filters or add a new product to the catalog.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const isLowStock = p.stock <= p.minStockThreshold;
                  return (
                    <tr
                      key={p.id}
                      style={{
                        borderBottom: "1px solid var(--border-color)",
                        transition: "background-color 0.15s ease",
                      }}
                    >
                      {/* Product Name & SKU */}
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
                              color: "#a78bfa",
                            }}
                          >
                            <Package size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                              {p.name}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginTop: "0.15rem" }}>
                              <Tag size={12} color="var(--accent-primary)" />
                              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--accent-primary)", fontWeight: 600 }}>
                                {p.sku}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Unit */}
                      <td style={{ padding: "1rem 1.25rem" }}>
                        <div style={{ color: "var(--text-primary)", fontSize: "0.85rem", fontWeight: 500 }}>
                          {p.category || "General"}
                        </div>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>
                          Unit: {p.unit}
                        </div>
                      </td>

                      {/* Selling Price */}
                      <td style={{ padding: "1rem 1.25rem" }}>
                        <div style={{ fontWeight: 700, color: "var(--success)", fontSize: "0.95rem" }}>
                          ₹{Number(p.price).toLocaleString()}
                        </div>
                        {p.costPrice && (
                          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                            Cost: ₹{Number(p.costPrice).toLocaleString()}
                          </div>
                        )}
                      </td>

                      {/* Stock Level with Low Stock indicator */}
                      <td style={{ padding: "1rem 1.25rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span
                            style={{
                              fontSize: "1rem",
                              fontWeight: 700,
                              color: isLowStock ? "#fbbf24" : "var(--text-primary)",
                            }}
                          >
                            {p.stock}
                          </span>
                          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                            {p.unit}
                          </span>

                          {isLowStock && (
                            <span
                              title={`Low Stock Warning: <= ${p.minStockThreshold} threshold`}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.2rem",
                                padding: "0.15rem 0.45rem",
                                borderRadius: "var(--radius-sm)",
                                backgroundColor: "rgba(245, 158, 11, 0.15)",
                                color: "#fbbf24",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                              }}
                            >
                              <AlertTriangle size={11} />
                              <span>LOW</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: "1rem 1.25rem" }}>
                        {getStatusBadge(p.status)}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "1rem 1.25rem", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setIsDetailOpen(true);
                            }}
                            title="View Product Details"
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

                          {canManageProducts && (
                            <button
                              onClick={() => {
                                setProductToEdit(p);
                                setIsFormOpen(true);
                              }}
                              title="Edit Product"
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
                          )}

                          {user?.role === "ADMIN" && (
                            <button
                              onClick={() => handleDelete(p)}
                              title="Delete Product"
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
                  );
                })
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
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchProductList}
        productToEdit={productToEdit}
      />

      {/* Detail Modal */}
      <ProductDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        product={selectedProduct}
        onEdit={(prod) => {
          setProductToEdit(prod);
          setIsFormOpen(true);
        }}
      />
    </div>
  );
};

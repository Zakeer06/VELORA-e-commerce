import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ExternalLink,
  X,
  AlertTriangle,
} from "lucide-react";
import { api, FALLBACK_PRODUCT_IMAGE, resolveImageUrl } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const AVAILABLE_IMAGES = [
  "/images/prod-ivory-coat.jpg",
  "/images/prod-camel-overcoat.jpg",
  "/images/prod-slate-overcoat.jpg",
  "/images/prod-cashmere-sweater.jpg",
  "/images/prod-ivory-knit.jpg",
  "/images/prod-ivory-trousers.jpg",
  "/images/prod-charcoal-trousers.jpg",
  "/images/prod-leather-loafers.jpg",
  "/images/prod-suede-boots.jpg",
  "/images/prod-structured-tote.jpg",
  "/images/prod-onyx-tote.jpg",
  "/images/prod-top-handle-bag.jpg",
  "/images/prod-sunglasses.jpg",
  "/images/prod-silk-scarf.jpg",
];

const EMPTY_PRODUCT = {
  category_id: "",
  name: "",
  sku: "",
  short_description: "",
  description: "",
  price: "",
  discount_price: "",
  stock_quantity: 15,
  sizesText: "XS, S, M, L, XL",
  colorsText: "Ivory:#EFECE6, Charcoal:#2F3136",
  image_url: AVAILABLE_IMAGES[0],
  is_featured: false,
  is_new_arrival: true,
  is_best_seller: false,
  is_active: true,
};

const EMPTY_CATEGORY = {
  name: "",
  description: "",
  image_url: AVAILABLE_IMAGES[0],
};

export default function AdminDashboardPage() {
  const { admin, logoutAdmin } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);

  // Category modal
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, prods, cats, ords, custs] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminProducts(),
        api.getAdminCategories(),
        api.getAdminOrders(orderStatusFilter),
        api.getAdminCustomers(),
      ]);
      setOverview(ov);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setCustomers(custs);
    } catch (err) {
      showToast(err.message || "Failed to load admin console data.", "error");
    } finally {
      setLoading(false);
    }
  }, [orderStatusFilter, showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  // Product Form Helpers
  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      category_id: categories[0]?.id ? String(categories[0].id) : "",
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      category_id: String(p.category_id),
      name: p.name,
      sku: p.sku,
      short_description: p.short_description || "",
      description: p.description,
      price: String(p.price),
      discount_price: p.discount_price !== null ? String(p.discount_price) : "",
      stock_quantity: p.stock_quantity,
      sizesText: Array.isArray(p.sizes) ? p.sizes.join(", ") : "",
      colorsText: Array.isArray(p.colors)
        ? p.colors.map((c) => `${c.name || c}:${c.hex || "#111111"}`).join(", ")
        : "",
      image_url: p.image_url,
      is_featured: p.is_featured,
      is_new_arrival: p.is_new_arrival,
      is_best_seller: p.is_best_seller,
      is_active: p.is_active,
    });
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const sizes = productForm.sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = productForm.colorsText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean)
      .map((entry) => {
        const [name, hex] = entry.split(":");
        return { name: (name || "").trim(), hex: (hex || "#111111").trim() };
      });

    const payload = {
      category_id: Number(productForm.category_id),
      name: productForm.name.trim(),
      sku: productForm.sku.trim(),
      short_description: productForm.short_description.trim() || null,
      description: productForm.description.trim(),
      price: Number(productForm.price),
      discount_price: productForm.discount_price !== "" ? Number(productForm.discount_price) : null,
      stock_quantity: Number(productForm.stock_quantity),
      sizes,
      colors,
      image_url: productForm.image_url.trim(),
      gallery_images: [productForm.image_url.trim()],
      is_featured: productForm.is_featured,
      is_new_arrival: productForm.is_new_arrival,
      is_best_seller: productForm.is_best_seller,
      is_active: productForm.is_active,
    };

    try {
      if (editingProductId) {
        await api.updateAdminProduct(editingProductId, payload);
        showToast("Product updated successfully.");
      } else {
        await api.createAdminProduct(payload);
        showToast("New product published to catalog.");
      }
      setProductModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || "Could not save product.", "error");
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.deleteAdminProduct(product.id);
      showToast("Product deleted.", "info");
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || "Could not delete product.", "error");
    }
  };

  // Category Form Helpers
  const openAddCategory = () => {
    setEditingCategoryId(null);
    setCategoryForm(EMPTY_CATEGORY);
    setCategoryModalOpen(true);
  };

  const openEditCategory = (cat) => {
    setEditingCategoryId(cat.id);
    setCategoryForm({
      name: cat.name,
      description: cat.description || "",
      image_url: cat.image_url || AVAILABLE_IMAGES[0],
    });
    setCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategoryId) {
        await api.updateAdminCategory(editingCategoryId, categoryForm);
        showToast("Category updated.");
      } else {
        await api.createAdminCategory(categoryForm);
        showToast("Category created.");
      }
      setCategoryModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || "Could not save category.", "error");
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.deleteAdminCategory(cat.id);
      showToast("Category deleted.", "info");
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || "Cannot delete category.", "error");
    }
  };

  // Order Status Update
  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await api.updateAdminOrderStatus(orderId, nextStatus);
      showToast(`Order updated to ${nextStatus}.`);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message || "Could not update order status.", "error");
    }
  };

  const navItems = [
    { id: "overview", label: "Sales Overview", icon: LayoutDashboard },
    { id: "products", label: `Products (${products.length})`, icon: Package },
    { id: "categories", label: `Categories (${categories.length})`, icon: FolderTree },
    { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: "customers", label: `Customers (${customers.length})`, icon: Users },
  ];

  return (
    <div className="min-h-screen bg-velora-stone/60">
      {/* Top Admin Bar */}
      <header className="bg-neutral-950 text-white border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-editorial text-2xl tracking-[0.22em] font-semibold">VELORA</span>
            <span className="text-[10px] uppercase tracking-[0.2em] bg-amber-200/15 text-amber-200 border border-amber-200/30 px-2.5 py-0.5">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-5">
            <span className="hidden sm:inline text-xs text-neutral-400">
              Signed in as <strong className="text-white">{admin?.full_name}</strong>
            </span>
            <Link
              to="/"
              className="text-xs uppercase tracking-wider text-neutral-300 hover:text-white inline-flex items-center gap-1.5"
            >
              Storefront <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="text-xs uppercase tracking-wider text-red-300 hover:text-red-200 inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-4 mb-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.16em] font-medium transition-colors ${
                  active
                    ? "bg-neutral-950 text-white"
                    : "bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-950"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {loading && !overview ? (
          <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-neutral-500">
            Loading Operations Data...
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW TAB */}
            {tab === "overview" && overview && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white border border-neutral-200 p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">Total Revenue</p>
                    <p className="text-2xl font-semibold tabular-nums text-neutral-950 mt-2">
                      ${Number(overview.total_revenue).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-white border border-neutral-200 p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">Total Orders</p>
                    <p className="text-2xl font-semibold tabular-nums text-neutral-950 mt-2">
                      {overview.total_orders}
                    </p>
                  </div>
                  <div className="bg-white border border-neutral-200 p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">Customers</p>
                    <p className="text-2xl font-semibold tabular-nums text-neutral-950 mt-2">
                      {overview.total_customers}
                    </p>
                  </div>
                  <div className="bg-white border border-neutral-200 p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">Active Products</p>
                    <p className="text-2xl font-semibold tabular-nums text-neutral-950 mt-2">
                      {overview.total_products}
                    </p>
                  </div>
                  <div className="bg-white border border-neutral-200 p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Low Stock (&le;5)
                    </p>
                    <p className="text-2xl font-semibold tabular-nums text-neutral-950 mt-2">
                      {overview.low_stock_products}
                    </p>
                  </div>
                </div>

                {/* Orders by status */}
                <div className="bg-white border border-neutral-200 p-6">
                  <h2 className="font-editorial text-2xl text-neutral-950 mb-4">Fulfillment Pipeline</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((st) => (
                      <div key={st} className="p-4 bg-velora-stone/70 border border-neutral-200">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">{st}</p>
                        <p className="text-xl font-semibold tabular-nums mt-1">
                          {overview.orders_by_status?.[st] || 0}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white border border-neutral-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-editorial text-2xl text-neutral-950">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab("orders")}
                      className="text-xs uppercase tracking-[0.16em] text-velora-accent hover:underline"
                    >
                      Manage All &rarr;
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-[11px] uppercase tracking-wider text-neutral-500 border-b border-neutral-200">
                        <tr>
                          <th className="py-3 pr-4">Order #</th>
                          <th className="py-3 pr-4">Customer</th>
                          <th className="py-3 pr-4">Status</th>
                          <th className="py-3 pr-4">Payment</th>
                          <th className="py-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {overview.recent_orders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 pr-4 font-medium">{ord.order_number}</td>
                            <td className="py-3 pr-4 text-neutral-600">
                              {ord.customer_name || ord.shipping_snapshot?.recipient_name}
                            </td>
                            <td className="py-3 pr-4 uppercase text-xs font-semibold">{ord.status}</td>
                            <td className="py-3 pr-4 uppercase text-xs text-neutral-600">
                              {ord.payment?.payment_method} ({ord.payment?.payment_status})
                            </td>
                            <td className="py-3 text-right tabular-nums font-semibold">
                              ${Number(ord.total_amount).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PRODUCTS TAB */}
            {tab === "products" && (
              <div className="bg-white border border-neutral-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="font-editorial text-2xl text-neutral-950">Product Catalog</h2>
                    <p className="text-xs text-neutral-500">Add, update, or remove items from the live MySQL store.</p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddProduct}
                    className="inline-flex items-center gap-2 bg-neutral-950 text-white px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-neutral-800"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-neutral-500 border-b border-neutral-200">
                      <tr>
                        <th className="py-3 pr-4">Product</th>
                        <th className="py-3 pr-4">Category</th>
                        <th className="py-3 pr-4">Price</th>
                        <th className="py-3 pr-4">Stock</th>
                        <th className="py-3 pr-4">Tags</th>
                        <th className="py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-velora-stone/40">
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={resolveImageUrl(p.image_url)}
                                alt={p.name}
                                onError={(e) => {
                                  if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                                  }
                                }}
                                className="w-11 h-14 object-cover bg-velora-stone shrink-0"
                              />
                              <div>
                                <p className="font-medium text-neutral-950">{p.name}</p>
                                <p className="text-xs text-neutral-400">{p.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 pr-4 text-neutral-600">{p.category_name}</td>
                          <td className="py-3.5 pr-4 tabular-nums">
                            {p.discount_price ? (
                              <div>
                                <span className="font-semibold">${Number(p.discount_price).toFixed(2)}</span>
                                <span className="text-xs text-neutral-400 line-through ml-1.5">
                                  ${Number(p.price).toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              <span className="font-semibold">${Number(p.price).toFixed(2)}</span>
                            )}
                          </td>
                          <td className="py-3.5 pr-4 tabular-nums">
                            <span
                              className={`px-2 py-0.5 text-xs ${
                                p.stock_quantity <= 5
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-50 text-emerald-800"
                              }`}
                            >
                              {p.stock_quantity}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4">
                            <div className="flex flex-wrap gap-1 text-[10px] uppercase tracking-wider">
                              {p.is_featured && <span className="bg-neutral-900 text-white px-1.5 py-0.5">Featured</span>}
                              {p.is_new_arrival && <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5">New</span>}
                              {p.is_best_seller && <span className="bg-neutral-200 text-neutral-800 px-1.5 py-0.5">Best</span>}
                            </div>
                          </td>
                          <td className="py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProduct(p)}
                                className="p-2 text-neutral-600 hover:text-neutral-950 border border-neutral-200 hover:border-neutral-950"
                                aria-label="Edit product"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className="p-2 text-red-600 hover:bg-red-50 border border-red-200"
                                aria-label="Delete product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. CATEGORIES TAB */}
            {tab === "categories" && (
              <div className="bg-white border border-neutral-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="font-editorial text-2xl text-neutral-950">Departments &amp; Categories</h2>
                    <p className="text-xs text-neutral-500">Organize catalog taxonomy.</p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddCategory}
                    className="inline-flex items-center gap-2 bg-neutral-950 text-white px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-neutral-800"
                  >
                    <Plus className="w-4 h-4" /> Add Category
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {categories.map((cat) => (
                    <div key={cat.id} className="border border-neutral-200 p-5 flex gap-4 justify-between">
                      <div className="flex gap-3.5 min-w-0">
                        <img
                          src={resolveImageUrl(cat.image_url || AVAILABLE_IMAGES[0])}
                          alt={cat.name}
                          onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                            }
                          }}
                          className="w-16 h-20 object-cover bg-velora-stone shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-neutral-950 truncate">{cat.name}</h3>
                          <p className="text-xs text-neutral-400">/{cat.slug}</p>
                          <p className="text-xs text-neutral-600 mt-1 line-clamp-2">{cat.description}</p>
                          <p className="text-[11px] uppercase tracking-wider text-velora-accent mt-2 tabular-nums">
                            {cat.product_count} products
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditCategory(cat)}
                          className="p-1.5 border border-neutral-200 text-neutral-600 hover:text-neutral-950"
                          aria-label="Edit category"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1.5 border border-red-200 text-red-600 hover:bg-red-50"
                          aria-label="Delete category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. ORDERS TAB */}
            {tab === "orders" && (
              <div className="bg-white border border-neutral-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="font-editorial text-2xl text-neutral-950">Order Management</h2>
                    <p className="text-xs text-neutral-500">Update fulfillment status and review payment state.</p>
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="border border-neutral-300 px-4 py-2 text-xs uppercase tracking-wider bg-white"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-neutral-500 border-b border-neutral-200">
                      <tr>
                        <th className="py-3 pr-4">Order #</th>
                        <th className="py-3 pr-4">Customer &amp; Destination</th>
                        <th className="py-3 pr-4">Items</th>
                        <th className="py-3 pr-4">Payment</th>
                        <th className="py-3 pr-4">Total</th>
                        <th className="py-3 text-right">Fulfillment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-4 pr-4 align-top">
                            <p className="font-semibold text-neutral-950">{ord.order_number}</p>
                            <p className="text-xs text-neutral-400">
                              {new Date(ord.created_at).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="py-4 pr-4 align-top">
                            <p className="font-medium text-neutral-900">
                              {ord.customer_name || ord.shipping_snapshot?.recipient_name}
                            </p>
                            <p className="text-xs text-neutral-500">{ord.customer_email}</p>
                            <p className="text-xs text-neutral-500">
                              {ord.shipping_snapshot?.city}, {ord.shipping_snapshot?.state}
                            </p>
                          </td>
                          <td className="py-4 pr-4 align-top text-xs text-neutral-600">
                            {ord.items.map((it) => (
                              <div key={it.id}>
                                {it.quantity}&times; {it.product_name}
                              </div>
                            ))}
                          </td>
                          <td className="py-4 pr-4 align-top text-xs uppercase">
                            <p className="font-medium">{ord.payment?.payment_method}</p>
                            <p className="text-neutral-500">{ord.payment?.payment_status}</p>
                          </td>
                          <td className="py-4 pr-4 align-top tabular-nums font-semibold">
                            ${Number(ord.total_amount).toFixed(2)}
                          </td>
                          <td className="py-4 align-top text-right">
                            <select
                              value={ord.status}
                              onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                              className="border border-neutral-300 px-3 py-1.5 text-xs uppercase tracking-wider bg-white focus:outline-none focus:border-neutral-950"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. CUSTOMERS TAB */}
            {tab === "customers" && (
              <div className="bg-white border border-neutral-200 p-6">
                <h2 className="font-editorial text-2xl text-neutral-950 mb-6">Registered Clients</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-neutral-500 border-b border-neutral-200">
                      <tr>
                        <th className="py-3 pr-4">Client Name</th>
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Phone</th>
                        <th className="py-3 pr-4">Orders</th>
                        <th className="py-3 pr-4">Lifetime Spend</th>
                        <th className="py-3 text-right">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td className="py-3.5 pr-4 font-medium text-neutral-950">{c.full_name}</td>
                          <td className="py-3.5 pr-4 text-neutral-600">{c.email}</td>
                          <td className="py-3.5 pr-4 text-neutral-500">{c.phone || "—"}</td>
                          <td className="py-3.5 pr-4 tabular-nums">{c.order_count}</td>
                          <td className="py-3.5 pr-4 tabular-nums font-semibold">
                            ${Number(c.total_spent).toFixed(2)}
                          </td>
                          <td className="py-3.5 text-right text-xs text-neutral-500">
                            {new Date(c.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-neutral-200 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6">
              <h3 className="font-editorial text-2xl text-neutral-950">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="text-neutral-500 hover:text-neutral-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    placeholder="VLR-OUT-099"
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Category
                  </label>
                  <select
                    required
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Discount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={productForm.discount_price}
                    onChange={(e) => setProductForm({ ...productForm, discount_price: e.target.value })}
                    placeholder="Optional"
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.stock_quantity}
                    onChange={(e) => setProductForm({ ...productForm, stock_quantity: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Studio Image
                  </label>
                  <select
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm bg-white"
                  >
                    {AVAILABLE_IMAGES.map((img) => (
                      <option key={img} value={img}>
                        {img.replace("/images/", "")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={productForm.sizesText}
                    onChange={(e) => setProductForm({ ...productForm, sizesText: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Colors (Name:#HEX, ...)
                  </label>
                  <input
                    type="text"
                    value={productForm.colorsText}
                    onChange={(e) => setProductForm({ ...productForm, colorsText: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-xs text-neutral-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                    className="accent-neutral-950"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_new_arrival}
                    onChange={(e) => setProductForm({ ...productForm, is_new_arrival: e.target.checked })}
                    className="accent-neutral-950"
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_best_seller}
                    onChange={(e) => setProductForm({ ...productForm, is_best_seller: e.target.checked })}
                    className="accent-neutral-950"
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })}
                    className="accent-neutral-950"
                  />
                  Active on Storefront
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 text-xs uppercase tracking-wider border border-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs uppercase tracking-wider bg-neutral-950 text-white hover:bg-neutral-800"
                >
                  {editingProductId ? "Save Changes" : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md border border-neutral-200 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6">
              <h3 className="font-editorial text-2xl text-neutral-950">
                {editingCategoryId ? "Edit Category" : "New Category"}
              </h3>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="text-neutral-500 hover:text-neutral-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                  Cover Image
                </label>
                <select
                  value={categoryForm.image_url}
                  onChange={(e) => setCategoryForm({ ...categoryForm, image_url: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 text-sm bg-white"
                >
                  {AVAILABLE_IMAGES.map((img) => (
                    <option key={img} value={img}>
                      {img.replace("/images/", "")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-5 py-2.5 text-xs uppercase tracking-wider border border-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs uppercase tracking-wider bg-neutral-950 text-white hover:bg-neutral-800"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
